import { NextResponse } from "next/server";
import { userService } from "./usersService";
//http://localhost:3000/user
export async function GET() {
    
    const users = await userService.getAll();
    console.log("Chegou no route /users verbo GET")
    return NextResponse.json(users);
}

export async function POST(req) {

    const body = await req.json();
    console.log("Chegou no route /users com esse body: verbo POST");
    console.log(body);
    const newUser = await userService.create(body);
    return NextResponse.json(newUser);
}

