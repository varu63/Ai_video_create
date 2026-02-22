
import LenisScroll from "./components/lenis-scroll";
import Navbar from "./components/navbar";
import Footer from "./components/footer";
import { Routes , Route } from "react-router-dom";
import Results from "./sections/Results";
import Home from "./sections/Home";
import Generated from "./sections/Generated";
import MyGeneration from "./sections/mygeneration";
import Community from "./sections/community";
import Plans from "./sections/plans";
import Loading from "./sections/loading";
import{Toaster} from"react-hot-toast";

export default function App() {
    return (
        <>
        <Toaster/>
            <LenisScroll />
           
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} /> 
                <Route path= "/generate" element ={<Generated />} />
                <Route path ="/results/:projectID" element={<Results />} />
                <Route path ="/my-generation" element={<MyGeneration />} /> 
                <Route path ="/community" element={<Community />} />
                <Route path="/plans" element={<Plans />} />
                <Route path="/loading" element={<Loading />} />
               
<Route path="/result/:projectId" element={<Results />} />
                

            </Routes>
            <Footer />
        </>
    );
}