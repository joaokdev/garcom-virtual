import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";

export async function GET() {
  try {
    await db().query("SELECT 1");

    return NextResponse.json({
      status: "ok",
      db: "ok",
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message: "Banco de dados indisponível.",
      },
      { status: 500 }
    );
  }
}
