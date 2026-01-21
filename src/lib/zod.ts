import z from "zod";


// auth 
export const login = z.object(
    {
        email: z.string().email("invaled email formater"),
        password: z.string().min(8, "must be more than 8 char").max(100, " too long")
    }
)

export const register = z.object({
    name: z.string().max(50),
    password: z.string().min(8, 'must be more than to 8 char').max(100, "too long"),
    email: z.string().email("email not formater")
})
