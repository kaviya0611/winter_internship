import bcrypt from 'bcrypt';
const password="hallo@123";
async function passwordDemo(){
    const hashedPassword=await bcrypt.hash(password,10);
    console.log("original password:",password);
    console.log("hashed password:",hashedPassword);

    const isMatch=await bcrypt.compare(password,hashedPassword);
    console.log("matched password:",isMatch);

    const isWrongMatch=await bcrypt.compare("kkdsnkjdn",hashedPassword);
    console.log("wrongMatch password:",isWrongMatch);
}
passwordDemo();