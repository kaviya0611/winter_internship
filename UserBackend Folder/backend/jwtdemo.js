import jwt from 'jsonwebtoken';
import { configDotenv } from 'dotenv';

configDotenv();

const user={
    id:"12345",
    email:"kaviya@example.com"
}

async function jwtdemo(){
    const token=jwt.sign(
        {
            id:user.id,
            email:user.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn:"1h"
        }
    )

    console.log("token:",token);
    const decoded=jwt.verify(
        token,process.env.JWT_SECRET
    )

    console.log("verified token:",decoded);
    console.log("user id:",decoded.id);
    console.log("user email:",decoded.email);

    try{
        const invalidtoken=token="123";
        jwt.verify(
            invalidtoken,process.env.JWT_SECRET
        )
    }catch(error){
        console.log("invalid token");
    }
}

jwtdemo();