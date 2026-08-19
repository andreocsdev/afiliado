"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import type { AffiliateCategory } from "@/config/categories";
import type { SearchFiltersState } from "./types";

type SearchFiltersProps = {
  categories: AffiliateCategory[];
  filters: SearchFiltersState;
  busy: boolean;
  onChange: (filters: SearchFiltersState) => void;
  onSubmit: () => void;
};

export function SearchFilters({ categories, filters, busy, onChange, onSubmit }: SearchFiltersProps) {
  const showCustomCategory = filters.categoryId === "__custom__";

  function update<Key extends keyof SearchFiltersState>(key: Key, value: SearchFiltersState[Key]) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <form
      className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-white p-4 shadow-soft lg:grid-cols-12"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <Field className="lg:col-span-4" label="Buscar produto" htmlFor="keyword">
        <input
          id="keyword"
          className="control"
          value={filters.keyword}
          placeholder="Ex: celular, air fryer, tenis"
          onChange={(event) => update("keyword", event.target.value)}
        />
      </Field>

      <Field className="lg:col-span-3" label="Categoria" htmlFor="category">
        <select
          id="category"
          className="control"
          value={filters.categoryId}
          onChange={(event) => update("categoryId", event.target.value)}
        >
          {categories.map((category) => (
            <option key={`${category.id}-${category.name}`} value={category.id}>
              {category.name}
            </option>
          ))}
          <option value="__custom__">ID personalizado</option>
        </select>
      </Field>

      {showCustomCategory ? (
        <Field className="lg:col-span-2" label="ID da categoria" htmlFor="customCategoryId">
          <input
            id="customCategoryId"
            className="control"
            inputMode="numeric"
            value={filters.customCategoryId}
            onChange={(event) => update("customCategoryId", event.target.value)}
          />
        </Field>
      ) : null}

      <Field className={showCustomCategory ? "lg:col-span-3" : "lg:col-span-5"} label="Ordenar por" htmlFor="sortMode">
        <select
          id="sortMode"
          className="control"
          value={filters.sortMode}
          onChange={(event) => update("sortMode", event.target.value as SearchFiltersState["sortMode"])}
        >
          <option value="recommended">Recomendados</option>
          <option value="discount">Maior desconto</option>
          <option value="commission">Maior comissao</option>
          <option value="estimatedEarning">Maior ganho estimado</option>
          <option value="rating">Melhor avaliacao</option>
          <option value="priceAsc">Menor preco</option>
          <option value="priceDesc">Maior preco</option>
        </select>
      </Field>

      <Field className="lg:col-span-2" label="Preco minimo" htmlFor="minPrice">
        <input
          id="minPrice"
          className="control"
          min="0"
          step="0.01"
          type="number"
          value={filters.minPrice}
          onChange={(event) => update("minPrice", event.target.value)}
        />
      </Field>

      <Field className="lg:col-span-2" label="Preco maximo" htmlFor="maxPrice">
        <input
          id="maxPrice"
          className="control"
          min="0"
          step="0.01"
          type="number"
          value={filters.maxPrice}
          onChange={(event) => update("maxPrice", event.target.value)}
        />
      </Field>

      <Field className="lg:col-span-2" label="Desconto minimo" htmlFor="minDiscount">
        <input
          id="minDiscount"
          className="control"
          min="0"
          max="100"
          step="1"
          type="number"
          value={filters.minDiscount}
          onChange={(event) => update("minDiscount", event.target.value)}
        />
      </Field>

      <Field className="lg:col-span-2" label="Avaliacao minima" htmlFor="minRating">
        <input
          id="minRating"
          className="control"
          min="0"
          max="5"
          step="0.1"
          type="number"
          value={filters.minRating}
          onChange={(event) => update("minRating", event.target.value)}
        />
      </Field>

      <Field className="lg:col-span-2" label="Itens por busca" htmlFor="limit">
        <select
          id="limit"
          className="control"
          value={filters.limit}
          onChange={(event) => update("limit", event.target.value)}
        >
          <option value="20">20</option>
          <option value="50">50</option>
          <option value="100">100</option>
        </select>
      </Field>

      <label className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-[#f7faf8] px-3 text-sm font-semibold text-ink lg:col-span-3 lg:self-end">
        <input
          className="h-4 w-4 accent-brand"
          type="checkbox"
          checked={filters.onlyDiscounted}
          onChange={(event) => update("onlyDiscounted", event.target.checked)}
        />
        Somente com desconto
      </label>

      <button
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 font-bold text-white transition hover:bg-[#c93c21] disabled:cursor-not-allowed disabled:opacity-60 lg:col-span-3 lg:self-end"
        disabled={busy}
        type="submit"
      >
        {busy ? <SlidersHorizontal className="h-4 w-4 animate-pulse" /> : <Search className="h-4 w-4" />}
        Buscar ofertas
      </button>
    </form>
  );
}

function Field({
  children,
  className,
  htmlFor,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  htmlFor: string;
  label: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className ?? ""}`} htmlFor={htmlFor}>
      <span className="text-sm font-bold text-muted">{label}</span>
      {children}
    </label>
  );
}
