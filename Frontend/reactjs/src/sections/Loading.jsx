import { Loader2Icon } from "lucide-react";
import { useEffect } from "react";


export default function Loading() {
    useEffect(() => {
        // Simulate loading for 3 seconds
        setTimeout(() => {
            // Redirect to results page after loading
            window.location.href = "/results";
        }, 3000)
    }, []);
    return (
        
        <div className="h-screen flex flex-col">
            <div className="flex items-center justify-center flex-1">
                <Loader2Icon className="size-8 animate-spin text-indigo-500"/>
            </div>
        </div>
    );
}