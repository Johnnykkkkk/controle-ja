import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return Response.json(categories);
  } catch (error) {
    console.error("ERRO AO BUSCAR CATEGORIAS:", error);

    return Response.json(
      { error: "Erro ao buscar categorias" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const category = await prisma.category.create({
      data: {
        name: body.name,
        type: body.type,
      },
    });

    return Response.json(category, { status: 201 });
  } catch (error) {
    console.error("ERRO AO CRIAR CATEGORIA:", error);

    return Response.json(
      { error: "Erro ao criar categorias" },
      { status: 500 }
    );
  }
}