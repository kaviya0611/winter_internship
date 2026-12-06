
const Logger = (req, res, next) => {
    console.log("logger executed");
    console.log("URL:", req.url);
    console.log("Method:", req.method);

    next();
};

console.log("Logger middleware loaded successfully");

export default Logger;
