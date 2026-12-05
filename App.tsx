import { useState } from "react";
import { SafeAreaView, View, Text, Pressable, ScrollView, StyleSheet, StatusBar } from "react-native";

// Cadastro dos locais (no protótipo fica fixo no app)
type Ponto = { beacon: string; nome: string; lado: "esquerda" | "direita" | "frente" };
type Local = { id: string; nome: string; pontos: Ponto[] };

const LOCAIS: Local[] = [
  {
    id: "hospital-exemplo",
    nome: "Hospital Exemplo",
    pontos: [
      { beacon: "PI_RECEPCAO", nome: "Recepção", lado: "esquerda" },
      { beacon: "PI_BANHEIRO", nome: "Banheiro", lado: "direita" },
      { beacon: "PI_UTI", nome: "UTI", lado: "direita" },
    ],
  },
];

type Tela = "conexao" | "locais" | "pontos";

export default function App() {
  const [tela, setTela] = useState<Tela>("conexao");
  const [conectado, setConectado] = useState(false);
  const [local, setLocal] = useState<Local | null>(null);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [enviado, setEnviado] = useState(false);

  const alternar = (beacon: string) => {
    setEnviado(false);
    setMarcados((atual) =>
      atual.includes(beacon) ? atual.filter((b) => b !== beacon) : [...atual, beacon]
    );
  };

  return (
    <SafeAreaView style={e.tela}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={e.conteudo}>
        {tela === "conexao" && (
          <View>
            <Text style={e.titulo} accessibilityRole="header">Pulseira guia</Text>
            <Text style={e.texto}>
              {conectado ? "Pulseira conectada." : "Pulseira não conectada."}
            </Text>
            <Botao
              texto={conectado ? "Continuar" : "Conectar pulseira"}
              dica={conectado ? "Abre a lista de locais" : "Procura e conecta a pulseira"}
              aoTocar={() => (conectado ? setTela("locais") : setConectado(true))}
            />
          </View>
        )}

        {tela === "locais" && (
          <View>
            <Text style={e.titulo} accessibilityRole="header">Escolha o local</Text>
            {LOCAIS.map((l) => (
              <Botao
                key={l.id}
                texto={l.nome}
                dica="Abre os pontos de interesse deste local"
                aoTocar={() => {
                  setLocal(l);
                  setTela("pontos");
                }}
              />
            ))}
          </View>
        )}

        {tela === "pontos" && local && (
          <View>
            <Text style={e.titulo} accessibilityRole="header">{local.nome}</Text>
            <Text style={e.texto}>Marque os pontos sobre os quais deseja ser avisado.</Text>
            {local.pontos.map((p) => {
              const marcado = marcados.includes(p.beacon);
              return (
                <Pressable
                  key={p.beacon}
                  onPress={() => alternar(p.beacon)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: marcado }}
                  accessibilityLabel={`${p.nome}, ${marcado ? "marcado" : "não marcado"}`}
                  accessibilityHint="Toque duas vezes para marcar ou desmarcar"
                  style={[e.item, marcado && e.itemMarcado]}
                >
                  <Text style={e.itemTexto}>{marcado ? "☑" : "☐"}  {p.nome}</Text>
                </Pressable>
              );
            })}
            <Botao
              texto="Enviar para a pulseira"
              dica="Envia a lista de pontos escolhidos para a pulseira"
              aoTocar={() => setEnviado(true)}
            />
            {enviado && (
              <Text style={e.texto} accessibilityLiveRegion="polite">
                Lista enviada. Você pode guardar o celular.
              </Text>
            )}
            <Botao texto="Voltar" dica="Volta para a lista de locais" aoTocar={() => setTela("locais")} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Botao({ texto, dica, aoTocar }: { texto: string; dica: string; aoTocar: () => void }) {
  return (
    <Pressable
      onPress={aoTocar}
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityHint={dica}
      style={e.botao}
    >
      <Text style={e.botaoTexto}>{texto}</Text>
    </Pressable>
  );
}

// Textos grandes e alto contraste, pensando em baixa visão
const e = StyleSheet.create({
  tela: { flex: 1, backgroundColor: "#000000" },
  conteudo: { padding: 24, paddingTop: 48 },
  titulo: { color: "#FFFFFF", fontSize: 32, fontWeight: "bold", marginBottom: 16 },
  texto: { color: "#FFFFFF", fontSize: 22, marginBottom: 20 },
  botao: { backgroundColor: "#FFD400", borderRadius: 12, paddingVertical: 20, marginBottom: 16 },
  botaoTexto: { color: "#000000", fontSize: 24, fontWeight: "bold", textAlign: "center" },
  item: { borderWidth: 2, borderColor: "#FFFFFF", borderRadius: 12, padding: 20, marginBottom: 12 },
  itemMarcado: { borderColor: "#FFD400", backgroundColor: "#222222" },
  itemTexto: { color: "#FFFFFF", fontSize: 24 },
});
