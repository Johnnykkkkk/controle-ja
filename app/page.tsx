
"use client";

import { useEffect, useState } from "react";

type Category = {
  id: number;
  name: string;
  type: "RECEITA" | "DESPESA";
};

type Transaction = {
  id: number;
  title: string;
  amount: number;
  type: "RECEITA" | "DESPESA";
  date?: string;
  description?: string | null;
  categoryId: number;
  category?: Category;
};

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [tipo, setTipo] = useState<"RECEITA" | "DESPESA">("RECEITA");
  const [titulo, setTitulo] = useState("");
  const [valor, setValor] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  async function carregarTransacoes() {
    try {
      const resposta = await fetch("/api/transactions");

      if (!resposta.ok) {
        throw new Error("Erro ao buscar movimentações");
      }

      const dados = await resposta.json();
      setTransactions(dados);
    } catch (error) {
      console.error(error);
      alert("Não foi possível carregar as movimentações.");
    } finally {
      setCarregando(false);
    }
  }

  async function carregarCategorias() {
    try {
      const resposta = await fetch("/api/categories");

      if (!resposta.ok) {
        throw new Error("Erro ao buscar categorias");
      }

      const dados = await resposta.json();
      setCategories(dados);
    } catch (error) {
      console.error(error);
      alert("Não foi possível carregar as categorias.");
    }
  }

  useEffect(() => {
    carregarTransacoes();
    carregarCategorias();
  }, []);

  const receitas = transactions
    .filter((item) => item.type === "RECEITA")
    .reduce((total, item) => total + item.amount, 0);

  const despesas = transactions
    .filter((item) => item.type === "DESPESA")
    .reduce((total, item) => total + item.amount, 0);

  const saldo = receitas - despesas;

  const categoriasDisponiveis = categories.filter(
    (categoria) => categoria.type === tipo
  );

  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function abrirFormulario(tipoSelecionado: "RECEITA" | "DESPESA") {
    setTipo(tipoSelecionado);
    setTitulo("");
    setValor("");
    setEditandoId(null);

    const primeiraCategoria = categories.find(
      (categoria) => categoria.type === tipoSelecionado
    );

    setCategoryId(
      primeiraCategoria ? String(primeiraCategoria.id) : ""
    );

    setMostrarFormulario(true);
  }

  function editarTransacao(item: Transaction) {
    setEditandoId(item.id);
    setTipo(item.type);
    setTitulo(item.title);
    setValor(String(item.amount).replace(".", ","));
    setCategoryId(String(item.categoryId));
    setMostrarFormulario(true);
  }

  async function salvarTransacao() {
    if (!titulo.trim() || !valor.trim() || !categoryId) {
      alert("Preencha todos os campos!");
      return;
    }

    const valorNumerico = Number(valor.replace(",", "."));

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      alert("Digite um valor válido!");
      return;
    }

    try {
      setSalvando(true);

      const editando = editandoId !== null;

      const resposta = await fetch(
        editando
          ? `/api/transactions/${editandoId}`
          : "/api/transactions",
        {
          method: editando ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: titulo.trim(),
            amount: valorNumerico,
            type: tipo,
            categoryId: Number(categoryId),
            ...(editando
              ? {}
              : {
                  date: new Date().toISOString(),
                  description: "",
                }),
          }),
        }
      );

      if (!resposta.ok) {
        const erro = await resposta.json().catch(() => null);
        throw new Error(
          erro?.error || "Erro ao salvar movimentação"
        );
      }

      setMostrarFormulario(false);
      setEditandoId(null);
      setTitulo("");
      setValor("");
      setCategoryId("");

      await carregarTransacoes();

      alert(
        editando
          ? "Movimentação atualizada com sucesso!"
          : "Movimentação cadastrada com sucesso!"
      );
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "Erro ao salvar movimentação."
      );
    } finally {
      setSalvando(false);
    }
  }

  async function excluirTransacao(id: number) {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir esta movimentação?"
    );

    if (!confirmar) return;

    try {
      const resposta = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });

      if (!resposta.ok) {
        throw new Error("Erro ao excluir movimentação");
      }

      await carregarTransacoes();
      alert("Movimentação excluída com sucesso!");
    } catch (error) {
      console.error(error);
      alert("Não foi possível excluir a movimentação.");
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#160b42] px-4 py-10 text-white sm:px-8">

      {/* Elementos decorativos */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-purple-600/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-pink-500/20 blur-3xl" />

      <div className="relative mx-auto max-w-5xl">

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
            Suas finanças organizadas para um amanhã melhor.
          </p>
        </header>

        {/* Saldo disponível */}
        <section className="mb-6 rounded-3xl border border-purple-400/30 bg-gradient-to-r from-[#321477] to-[#211052] p-7 shadow-2xl sm:p-9">
          <p className="text-sm font-medium text-purple-200">
            Saldo disponível
          </p>

          <h2 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl">
            {formatarMoeda(saldo)}
          </h2>

          <p className="mt-3 text-sm text-purple-200">
            Resultado das suas receitas menos despesas.
          </p>
        </section>

        {/* Receitas e despesas */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="rounded-3xl border border-emerald-400/20 bg-white/[0.07] p-6 shadow-xl backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/15 text-2xl text-emerald-300">
                ↗
              </div>
              <p className="font-semibold text-purple-100">
                Receitas
              </p>
            </div>

            <h3 className="mt-5 text-3xl font-bold text-emerald-300">
              {formatarMoeda(receitas)}
            </h3>
          </div>

          <div className="rounded-3xl border border-pink-400/20 bg-white/[0.07] p-6 shadow-xl backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-400/15 text-2xl text-pink-300">
                ↘
              </div>
              <p className="font-semibold text-purple-100">
                Despesas
              </p>
            </div>

            <h3 className="mt-5 text-3xl font-bold text-pink-300">
              {formatarMoeda(despesas)}
            </h3>
          </div>
        </section>

        {/* Ações rápidas */}
        <section className="mb-8 rounded-3xl border border-purple-400/30 bg-white/[0.07] p-6 shadow-xl backdrop-blur-xl sm:p-8">
          <h2 className="mb-5 text-xl font-bold">
            Ações rápidas
          </h2>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => abrirFormulario("RECEITA")}
              className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-3 font-bold text-white shadow-lg transition hover:brightness-110"
            >
              + Nova receita
            </button>

            <button
              onClick={() => abrirFormulario("DESPESA")}
              className="rounded-2xl bg-gradient-to-r from-[#ff665f] to-[#fa477e] px-5 py-3 font-bold text-white shadow-lg transition hover:brightness-110"
            >
              + Nova despesa
            </button>

            <a
              href="/categorias"
              className="rounded-2xl border border-purple-300/40 bg-purple-400/20 px-5 py-3 font-bold text-white transition hover:bg-purple-400/30"
            >
              Gerenciar categorias
            </a>
          </div>
        </section>

        {/* Formulário de movimentação */}
        {mostrarFormulario && (
          <section className="mb-8 rounded-3xl border border-purple-400/30 bg-white/[0.07] p-6 shadow-2xl backdrop-blur-xl sm:p-8">

            <h2 className="mb-2 text-2xl font-bold">
              {editandoId !== null
                ? "Editar movimentação"
                : `Nova ${tipo === "RECEITA" ? "receita" : "despesa"}`}
            </h2>

            <p className="mb-6 text-sm text-purple-200">
              Preencha os dados da sua movimentação.
            </p>

            <div className="flex flex-col gap-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-purple-100">
                  Título
                </label>

                <input
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ex: Salário, Alimentação..."
                  className="w-full rounded-2xl border border-purple-400/40 bg-purple-950/50 px-5 py-4 text-white outline-none placeholder:text-purple-300/60 focus:border-pink-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-purple-100">
                  Valor (R$)
                </label>

                <input
                  type="text"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  placeholder="Ex: 150,00"
                  className="w-full rounded-2xl border border-purple-400/40 bg-purple-950/50 px-5 py-4 text-white outline-none placeholder:text-purple-300/60 focus:border-pink-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-purple-100">
                  Categoria
                </label>

                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-2xl border border-purple-400/40 bg-[#28165c] px-5 py-4 text-white outline-none focus:border-pink-400"
                >
                  <option value="">
                    Selecione uma categoria
                  </option>

                  {categoriasDisponiveis.map((categoria) => (
                    <option
                      key={categoria.id}
                      value={categoria.id}
                    >
                      {categoria.name}
                    </option>
                  ))}
                </select>

                {categoriasDisponiveis.length === 0 && (
                  <p className="mt-2 text-sm text-pink-300">
                    Cadastre uma categoria deste tipo antes de continuar.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={salvarTransacao}
                  disabled={salvando}
                  className="rounded-2xl bg-gradient-to-r from-[#ff665f] to-[#fa477e] px-6 py-3 font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
                >
                  {salvando
                    ? "Salvando..."
                    : editandoId !== null
                      ? "Salvar alterações"
                      : "Salvar"}
                </button>

                <button
                  onClick={() => {
                    setMostrarFormulario(false);
                    setEditandoId(null);
                  }}
                  className="rounded-2xl border border-purple-300/30 bg-white/10 px-6 py-3 font-bold text-white transition hover:bg-white/20"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Últimas movimentações */}
        <section className="rounded-3xl border border-purple-400/30 bg-white/[0.07] p-6 shadow-2xl backdrop-blur-xl sm:p-8">

          <div className="mb-6">
            <h2 className="text-2xl font-bold">
              Últimas movimentações
            </h2>

            <p className="mt-1 text-sm text-purple-200">
              Acompanhe suas entradas e saídas.
            </p>
          </div>

          {carregando ? (
            <p className="py-8 text-center text-purple-200">
              Carregando movimentações...
            </p>
          ) : transactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-purple-400/40 p-8 text-center">
              <p className="font-semibold">
                Nenhuma movimentação cadastrada.
              </p>
              <p className="mt-2 text-sm text-purple-200">
                Comece cadastrando sua primeira receita ou despesa.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {transactions.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-300/20 bg-purple-950/40 p-4 transition hover:border-purple-300/50"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${
                        item.type === "RECEITA"
                          ? "bg-emerald-400/15 text-emerald-300"
                          : "bg-pink-400/15 text-pink-300"
                      }`}
                    >
                      {item.type === "RECEITA" ? "↗" : "↘"}
                    </div>

                    <div>
                      <p className="font-bold text-white">
                        {item.title}
                      </p>

                      <p className="mt-1 text-sm text-purple-200">
                        {item.type === "RECEITA" ? "Receita" : "Despesa"}
                        {item.category?.name
                          ? ` • ${item.category.name}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`font-bold ${
                        item.type === "RECEITA"
                          ? "text-emerald-300"
                          : "text-pink-300"
                      }`}
                    >
                      {item.type === "RECEITA" ? "+" : "-"}
                      {formatarMoeda(item.amount)}
                    </span>

                    <button
                      onClick={() => editarTransacao(item)}
                      className="rounded-xl border border-blue-400/30 bg-blue-400/10 px-3 py-2 text-sm font-semibold text-blue-300 transition hover:bg-blue-400/20"
                    >
                      Editar
                    </button>

                    <button
                      onClick={() => excluirTransacao(item.id)}
                      className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Rodapé */}
        <footer className="mt-10 pb-6 text-center text-sm text-purple-300/70">
          Controle Já © 2026 — Suas finanças organizadas.
        </footer>

      </div>
    </main>
  );
}
