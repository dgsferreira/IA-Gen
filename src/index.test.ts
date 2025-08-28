import { getCoordinates, getWeather } from "./index.js";

describe("Funções de clima", () => {
  it("Deve buscar coordenadas de uma cidade válida", async () => {
    const coords = await getCoordinates("São Paulo");
    expect(coords).toHaveProperty("latitude");
    expect(coords).toHaveProperty("longitude");
  });

  it("Deve lançar erro para cidade inválida", async () => {
    await expect(getCoordinates("CidadeInexistenteXYZ")).rejects.toThrow(
      "Cidade não encontrada"
    );
  });

  it("Deve buscar temperatura para coordenadas válidas", async () => {
    const temp = await getWeather(-23.55, -46.63); // São Paulo
    expect(typeof temp).toBe("number");
  });
});
