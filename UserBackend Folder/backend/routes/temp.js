import express from "express";
import ai from "../config/gemini.js";

const router=express.Router();
router.get("/test",(req,res)=>{
    res.send("AI routes working succesfully");
});
router.post("/summarize", async (req, res) => {
  try {
    const { task } = req.body;

    if(!task){
        res.json({
            message:"task is required"
        });
    }
    const response=await ai.models.generateContent({
        model:"gemini-3.5-flash-lite",
        contents:`Summarize this task in 2 sentences:${task}`,
    });
    res.json({ summary: response.text });
    } catch (error) {
       console.error("Gemini error:", error);
       res.status(500).json({
          massage:"AI summarization failed",
          error: error.message 
        });
    }
});
export default router;