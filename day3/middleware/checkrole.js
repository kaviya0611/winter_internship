    const checkrole = (req, res, next) => {
        const role=req.body.role;

        if(role==="admin"){
            console.log("admin role");
            next();
        }
        else{
            console.log("only admin");
            return res.status(403).json({ message: "admin only access this page" });
        }

};

console.log("checkrole middleware loaded successfully");

export default checkrole;
