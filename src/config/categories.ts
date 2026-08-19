export type AffiliateCategory = {
  id: string;
  name: string;
};

// A API/Explorer oficial nao publica uma lista estavel de nomes de categorias.
// Preencha IDs reais aqui quando confirmar os productCatId aceitos pela sua conta.
export const shopeeCategories: AffiliateCategory[] = [
  { id: "", name: "Todas" },
  // { id: "INSIRA_ID_REAL", name: "Eletronicos" },
  // { id: "INSIRA_ID_REAL", name: "Celulares" },
  // { id: "INSIRA_ID_REAL", name: "Casa" },
  // { id: "INSIRA_ID_REAL", name: "Moda" },
  // { id: "INSIRA_ID_REAL", name: "Beleza" },
];
