
import { prisma } from "@/lib/prisma";

// GET - Buscar categoria pelo ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryId = Number(id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return Response.json({ error: "ID inválido" }, { status: 400 });
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: { transactions: true },
    });

    if (!category) {
      return Response.json(
        { error: "Categoria não encontrada" },
        { status: 404 }
      );
    }

    return Response.json(category);
  } catch (error) {
    return Response.json(
      { error: "Erro ao buscar categoria" },
      { status: 500 }
    );
  }
}

// PATCH - Editar categoria
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryId = Number(id);
    const body = await request.json();

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return Response.json({ error: "ID inválido" }, { status: 400 });
    }

    const category = await prisma.category.update({
      where: { id: categoryId },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.type !== undefined && { type: body.type }),
      },
    });

    return Response.json(category);
  } catch (error) {
    return Response.json(
      { error: "Erro ao editar categoria" },
      { status: 500 }
    );
  }
}

// DELETE - Excluir categoria
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryId = Number(id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return Response.json({ error: "ID inválido" }, { status: 400 });
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: { transactions: true },
    });

    if (!category) {
      return Response.json(
        { error: "Categoria não encontrada" },
        { status: 404 }
      );
    }

    if (category.transactions.length > 0) {
      return Response.json(
        { error: "Categoria possui movimentações e não pode ser excluída" },
        { status: 409 }
      );
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    return Response.json({ message: "Categoria excluída com sucesso" });
  } catch (error) {
    return Response.json(
      { error: "Erro ao excluir categoria" },
      { status: 500 }
    );
  }
}
