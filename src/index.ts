
// index.ts
import fetch from "node-fetch";
import readline from "readline-sync";

/**
 * Cache simples em memória para resultados de cidades
 * Não armazena dados sensíveis, apenas para otimizar chamadas à API
 */
const weatherCache: Record<string, number> = {};

/**
 * Busca latitude e longitude da cidade usando Open-Meteo Geocoding API
 */
async function getCoordinates(city: string) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;
  const response = await fetch(geoUrl);
  if (!response.ok) throw new Error("Erro ao buscar localização");
  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error("Cidade não encontrada");
  }
  const { latitude, longitude } = data.results[0];
  return { latitude, longitude };
}

/**
 * Busca temperatura atual usando Open-Meteo Weather API
 */
async function getWeather(latitude: number, longitude: number): Promise<number> {
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`;
  const response = await fetch(weatherUrl);
  if (!response.ok) throw new Error("Erro ao buscar clima");
  const data = await response.json();
  return data.current.temperature_2m;
}

/**
 * Consulta o clima para uma lista de cidades, usando cache
 */
async function showWeatherForCities(cities: string[]) {
  for (const city of cities) {
    try {
      // Verifica cache
      if (weatherCache[city]) {
        console.log(`🌤️ [CACHE] ${city}: ${weatherCache[city]}°C`);
        continue;
      }
      const { latitude, longitude } = await getCoordinates(city);
      const temperature = await getWeather(latitude, longitude);
      weatherCache[city] = temperature;
      console.log(`🌤️ ${city}: ${temperature}°C`);
    } catch (error: any) {
      // Tratamento de erro detalhado
      console.error(`❌ Erro em ${city}:`, error.message);
    }
  }
}

/**
 * Função principal: lê cidades do usuário e exibe clima
 */
async function main() {
  console.log("=== Consulta de Clima ===");
  const input = readline.question("Digite o nome das cidades separadas por vírgula: ");
  // Sanitiza entrada e limita tamanho
  const cities = input.split(",").map(c => c.trim()).filter(c => c.length > 0 && c.length < 50);
  if (cities.length === 0) {
    console.error("Nenhuma cidade válida informada.");
    return;
  }
  await showWeatherForCities(cities);
}

main();

// Exporta funções para testes
export { getCoordinates, getWeather };
