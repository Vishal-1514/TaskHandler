import dbConnect from "@/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();

    return NextResponse.json({
      ok: true,
      message: "MongoDB connected successfully",
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "MongoDB connection failed",
      },
      {
        status: 500,
      }
    );
  }
}