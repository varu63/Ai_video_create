
import { Request, Response } from "express";
import { verifyWebhook } from "@clerk/express/webhooks";
import { prisma } from "../configs/prisma";
import * as Sentry from "@sentry/node";

const clerkWebhooks = async (req: Request, res: Response) => {
  try {
    // 🔐 Verify webhook signature + timestamp
    const evt = await verifyWebhook(req);

    const { data, type } = evt;

    if (!type || !data) {
      return res.status(400).json({ message: "Invalid webhook payload" });
    }

    switch (type) {
      case "user.created": {
        await prisma.user.create({
          data: {
            id: data.id,
            email: data.email_addresses?.[0]?.email_address ?? "",
            name: `${data.first_name ?? ""} ${data.last_name ?? ""}`.trim(),
            image: data.image_url ?? "",
          },
        });
        break;
      }

      case "user.updated": {
        await prisma.user.update({
          where: { id: data.id },
          data: {
            email: data.email_addresses?.[0]?.email_address ?? "",
            name: `${data.first_name ?? ""} ${data.last_name ?? ""}`.trim(),
            image: data.image_url ?? "",
          },
        });
        break;
      }

      case "user.deleted": {
        await prisma.user.delete({
          where: { id: data.id },
        });
        break;
      }

      // case "paymentAttempt.updated": {
      //   if (
      //     (data.charge_type === "recurring" ||
      //       data.charge_type === "checkout") &&
      //     data.status === "paid"
      //   ) {
      //     const creditsMap = {
      //       pro: 80,
      //       premium: 240,
      //     };

      //     const clerkUserId = data.payer?.user_id;
      //     const planSlug =data.subscription_items?.[0]?.plan?.slug as keyof typeof creditsMap;

      //     if (!clerkUserId || !creditsMap[planSlug]) {
      //       return res.status(400).json({ message: "Invalid plan or user" });
      //     }

      //     await prisma.user.update({
      //       where: { id: clerkUserId },
      //       data: {
      //         credits: {
      //           increment: creditsMap[planSlug],
      //         },
      //       },
      //     });
      //   }
      //   break;
      // }
      case "paymentAttempt.updated": {
  // Only process successful payments
  if (data.status !== "paid") {
    break;
  }

  const clerkUserId = data.payer?.user_id;

  if (!clerkUserId) {
    console.error("Missing clerk user ID in payment webhook");
    return res.status(400).json({ message: "User not found in payment" });
  }

  // Safely extract plan slug
  const planSlug =
    data.subscription_items?.[0]?.plan?.slug ||
    data.checkout?.line_items?.[0]?.price?.product?.slug ||
    null;

  if (!planSlug) {
    console.error("Plan slug missing in webhook payload");
    return res.status(400).json({ message: "Plan not found" });
  }

  const creditsMap: Record<string, number> = {
    pro: 80,
    premium: 240,
  };

  const creditsToAdd = creditsMap[planSlug];

  if (!creditsToAdd) {
    console.error("Invalid plan slug:", planSlug);
    return res.status(400).json({ message: "Invalid plan" });
  }

  // Increment credits
  await prisma.user.update({
    where: { id: clerkUserId },
    data: {
      credits: {
        increment: creditsToAdd,
      },
    },
  });

  console.log(
    `Credits added: ${creditsToAdd} to user ${clerkUserId} for plan ${planSlug}`
  );

  break;
}

      default:
        // Ignore unhandled events safely
        break;
    }

    return res.status(200).json({ message: `Webhook received: ${type}` });
  } catch (error: any) {
    Sentry.captureException(error);
    console.error("Webhook verification failed:", error);
    return res.status(400).json({ message: error.message });
  }
};

export default clerkWebhooks;