import express  from "express";
import Redis  from "ioredis";

const app = express();
const redis = new Redis("redis://localhost:6379/");

app.use(express.json());

function otpkey(phone){
    return `otp:${phone}`;
}

app.post('/otp',async(req,res)=>{
    const { phone } = req.body;
    const otp = Math.floor(100000+Math.random()*900000).toString();

    await redis.set(otpkey(phone),otp,'EX',30)//valid util 30 sec //EX stands for expiry

    res.json({messsage:'OTP sent',otp});
})
