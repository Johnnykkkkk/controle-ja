
"use client";

import { useEffect, useState } from "react";

type Category = {
  id: number;
  name: string;
  type: "RECEITA" | "DESPESA";
};

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState<"RECEITA" | "DESPESA">("DESPESA");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  async function carregarCategorias() {
    try {
      const resposta = await fetch("/api/categories");

      if (!resposta.ok) {
        throw new Error("Erro ao carregar categorias");
      }

      setCategorias(await resposta.json());
    } catch (error) {
      console.error(error);
      alert("Não foi possível carregar as categorias.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarCategorias();
  }, []);

  async function cadastrarCategoria() {
    if (!nome.trim()) {
      alert("Digite o nome da categoria!");
      return;
    }

    try {
      setSalvando(true);

      const resposta = await fetch("/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: nome.trim(),
          type: tipo,
        }),
      });

      if (!resposta.ok) {
        throw new Error("Erro ao cadastrar categoria");
      }

      setNome("");
      await carregarCategorias();

      alert("Categoria cadastrada com sucesso!");
    } catch (error) {
      console.error(error);
      alert("Não foi possível cadastrar a categoria.");
    } finally {
      setSalvando(false);
    }
  }

  async function excluirCategoria(id: number) {
    const confirmar = window.confirm(
      "Deseja realmente excluir esta categoria?"
    );

    if (!confirmar) return;

    try {
      const resposta = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
      });

      if (resposta.status === 409) {
        alert(
          "Esta categoria possui movimentações vinculadas e não pode ser excluída."
        );
        return;
      }

      if (!resposta.ok) {
        throw new Error("Erro ao excluir categoria");
      }

      await carregarCategorias();
      alert("Categoria excluída com sucesso!");
    } catch (error) {
      console.error(error);
      alert("Não foi possível excluir a categoria.");
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#160b42] px-4 py-10 text-white sm:px-8">

      {/* Elementos decorativos */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-purple-600/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-pink-500/20 blur-3xl" />

      <div className="relative mx-auto max-w-4xl">

        {/* Cabeçalho */}
        <header className="mb-10 text-center">
          <div className="mb-5 flex justify-center">
            <div className="flex h-16 w-16 items-end justify-center gap-1 rounded-2xl bg-white/10 p-3">
              <span className="h-6 w-3 rounded-full bg-cyan-400" />
              <span className="h-9 w-3 rounded-full bg-purple-400" />
              <span className="h-12 w-3 rounded-full bg-gradient-to-t from-orange-400 to-pink-500" />
            </div>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Controle <span className="text-[#ff665f]">Já</span>
          </h1>

          <p className="mt-3 text-base text-purple-200">
            Organize suas finanças para um amanhã melhor.
          </p>

          <a
            href="/"
            className="mt-6 inline-flex items-center rounded-full border border-purple-400/40 bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            ← Voltar ao início
          </a>
        </header>

        {/* Formulário */}
        <section className="rounded-3xl border border-purple-400/30 bg-white/[0.07] p-6 shadow-2xl backdrop-blur-xl sm:p-9">

          <h2 className="mb-2 text-2xl font-bold">
            Nova categoria
          </h2>

          <p className="mb-7 text-sm text-purple-200">
            Crie categorias para organizar suas receitas e despesas.
          </p>

          <div className="flex flex-col gap-5">

            <div>
              <label className="mb-2 block text-sm font-semibold text-purple-100">
                Nome da categoria
              </label>

              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Alimentação, Salário..."
                className="w-full rounded-2xl border border-purple-400/40 bg-purple-950/50 px-5 py-4 text-white outline-none transition placeholder:text-purple-300/60 focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-purple-100">
                Tipo de categoria
              </label>

              <select
                value={tipo}
                onChange={(e) =>
                  setTipo(e.target.value as "RECEITA" | "DESPESA")
                }
                className="w-full rounded-2xl border border-purple-400/40 bg-[#28165c] px-5 py-4 text-white outline-none transition focus:border-pink-400"
              >
                <option value="DESPESA">Despesa</option>
                <option value="RECEITA">Receita</option>
              </select>
            </div>

            <button
              onClick={cadastrarCategoria}
              disabled={salvando}
              className="rounded-2xl bg-gradient-to-r from-[#ff665f] to-[#fa477e] px-6 py-4 font-bold text-white shadow-lg shadow-pink-900/30 transition hover:scale-[1.01] hover:brightness-110 disabled:opacity-50"
            >
              {salvando ? "Salvando..." : "+ Cadastrar categoria"}
            </button>
          </div>
        </section>

        {/* Lista de categorias */}
        <section className="mt-8 rounded-3xl border border-purple-400/30 bg-white/[0.07] p-6 shadow-2xl backdrop-blur-xl sm:p-9">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">
                Minhas categorias
              </h2>

              <p className="mt-1 text-sm text-purple-200">
                Categorias cadastradas no sistema.
              </p>
            </div>

            <span className="rounded-full border border-purple-300/30 bg-purple-400/20 px-4 py-2 text-sm font-semibold text-purple-100">
              {categorias.length} categorias
            </span>
          </div>

          {carregando ? (
            <p className="py-8 text-center text-purple-200">
              Carregando categorias...
            </p>
          ) : categorias.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-purple-400/40 p-8 text-center">
              <p className="font-semibold">
                Nenhuma categoria cadastrada.
              </p>
              <p className="mt-2 text-sm text-purple-200">
                Cadastre sua primeira categoria acima.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {categorias.map((categoria) => (
                <div
                  key={categoria.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-300/20 bg-purple-950/40 p-4 transition hover:border-purple-300/50"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${
                        categoria.type === "RECEITA"
                          ? "bg-emerald-400/15 text-emerald-300"
                          : "bg-pink-400/15 text-pink-300"
                      }`}
                    >
                      {categoria.type === "RECEITA" ? "↗" : "↘"}
                    </div>

                    <div>
                      <p className="font-bold text-white">
                        {categoria.name}
                      </p>

                      <p
                        className={`mt-1 text-sm font-medium ${
                          categoria.type === "RECEITA"
                            ? "text-emerald-300"
                            : "text-pink-300"
                        }`}
                      >
                        {categoria.type === "RECEITA"
                          ? "Receita"
                          : "Despesa"}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => excluirCategoria(categoria.id)}
                    className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/25"
                  >
                    Excluir
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-10 text-center text-sm text-purple-300/70">
          Controle Já © 2026 — Suas finanças organizadas.
        </footer>

      </div>
    </main>
  );
}
