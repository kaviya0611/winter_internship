import rareLimit from "express-rate-limit";

const aiLimiter = rareLimit({
    windowMs: 1* 60 * 1000,
    limit:5,
    message:{ message: "Too many requests , please try again later." },

    standardHeaders:true,
    legacyHeaders:false
});
export default aiLimiter;
    