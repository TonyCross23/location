import { createZodDto } from "nestjs-zod";
import z from "zod";


const LoginSchema = z.object({
    email: z.string().email().min(1, { message: "Email is required" }),
    password: z.string().min(1, { message: "Password is required" }),
})

export class LoginDto extends createZodDto(LoginSchema) {}