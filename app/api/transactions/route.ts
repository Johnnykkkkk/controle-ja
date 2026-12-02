
import { prisma } from "@/lib/prisma";

// GET - Listar todas as movimentações
export async function GET() {
  try {
    const transactions = await prisma.transaction.findMany({
      include: { category: true },
      orderBy: { date: "desc" },
    });

    return Response.json(transactions);
  } catch (error) {
    console.error("ERRO AO BUSCAR MOVIMENTAÇÕES:", error);
    return Response.json(
      { error: "Erro ao buscar movimentações" },
      { status: 500 }
    );
  }
}

// POST - Cadastrar movimentação
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const transaction = await prisma.transaction.create({
      data: {
        title: body.title,
        amount: Number(body.amount),
        type: body.type,
        date: body.date ? new Date(body.date) : new Date(),
        description: body.description || null,
        categoryId: Number(body.categoryId),
      },
      include: { category: true },
    });

    return Response.json(transaction, { status: 201 });
  } catch (error) {
    console.error("ERRO AO CADASTRAR MOVIMENTAÇÃO:", error);
    return Response.json(
      { error: "Erro ao cadastrar movimentação" },
      { status: 500 }
    );
  }
}
