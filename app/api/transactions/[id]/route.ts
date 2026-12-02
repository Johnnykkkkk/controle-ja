
import { prisma } from "@/lib/prisma";

// GET - Buscar movimentação pelo ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const transactionId = Number(id);

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return Response.json({ error: "ID inválido" }, { status: 400 });
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { category: true },
    });

    if (!transaction) {
      return Response.json(
        { error: "Movimentação não encontrada" },
        { status: 404 }
      );
    }

    return Response.json(transaction);
  } catch (error) {
    console.error("ERRO AO BUSCAR MOVIMENTAÇÃO:", error);

    return Response.json(
      { error: "Erro ao buscar movimentação" },
      { status: 500 }
    );
  }
}
// PATCH - Editar movimentação
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const transactionId = Number(id);
    const body = await request.json();

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return Response.json({ error: "ID inválido" }, { status: 400 });
    }

    const transaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.amount !== undefined && { amount: body.amount }),
        ...(body.type !== undefined && { type: body.type }),
        ...(body.date !== undefined && { date: new Date(body.date) }),
        ...(body.description !== undefined && {
          description: body.description,
        }),
        ...(body.categoryId !== undefined && {
          categoryId: body.categoryId,
        }),
      },
    });

    return Response.json(transaction);
  } catch (error) {
    console.error("ERRO AO EDITAR MOVIMENTAÇÃO:", error);

    return Response.json(
      { error: "Erro ao editar movimentação" },
      { status: 500 }
    );
  }
}

// DELETE - Excluir movimentação
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const transactionId = Number(id);

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return Response.json({ error: "ID inválido" }, { status: 400 });
    }

    await prisma.transaction.delete({
      where: { id: transactionId },
    });

    return Response.json({
      message: "Movimentação excluída com sucesso",
    });
  } catch (error) {
    console.error("ERRO AO EXCLUIR MOVIMENTAÇÃO:", error);

    return Response.json(
      { error: "Erro ao excluir movimentação" },
      { status: 500 }
    );
  }
}
