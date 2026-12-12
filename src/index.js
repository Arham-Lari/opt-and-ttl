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

    //acessing the otp to redis
    await redis.set(otpkey(phone),otp,'EX',30)//valid util 30 sec //EX stands for expiry

    res.json({messsage:'OTP sent',otp});
})

app.post('/otp/verify',async(req,res)=>{
    const {phone,otp} = req.body;
    const saveOTP = await redis.get(otpkey(phone));

    if(!saveOTP){
        return res.status(400).json({messsage:"otp expired"});
    }

    if(saveOTP !== otp){
        res.status(400).json({messsage:"Invalid OTP"})
    }

    await redis.del(otpkey(phone));
    res.json({messsage:"Otp verified successfully"});
})

app.get('/otp/:phone/ttl',async(req,res)=>{
   const ttl = await redis.ttl(otpkey(req.params.phone));
   res.json({ttl});
})

app.listen(3000,()=>{
    console.log("the app is listening on the port : ",3000);
})
