import { NextResponse } from "next/server";
import { postsService } from "./postsService";
//http://localhost:3000/user
export async function GET() {
    
    const posts = await postsService.getAll();
    console.log("Chegou no route /users verbo GET")
    return NextResponse.json(posts);
}

export async function POST(req) {

    const body = await req.json();
    console.log("Chegou no route /users com esse body: verbo POST");
    console.log(body);
    const newUser = await postsService.create(body);
    return NextResponse.json(newUser);
}