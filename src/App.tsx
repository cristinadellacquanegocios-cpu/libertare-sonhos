import React, { useState, useEffect, useRef, useMemo } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
  collection,
  addDoc,
  deleteDoc,
} from "firebase/firestore";
import {
  Mic,
  Square,
  Plus,
  Sparkles,
  BookOpen,
  User,
  Trash2,
  Copy,
  Check,
  Search,
  ChevronDown,
  ChevronUp,
  Save,
  LogOut,
  Moon,
  Clock,
  Edit3,
  AlertCircle,
  Download,
  FileText,
  Send,
  Layers,
} from "lucide-react";

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyDX9ne7lkI8xTyijxznjlsZRGP35GdEjZQ",
  authDomain: "libertare-sonhos.firebaseapp.com",
  projectId: "libertare-sonhos",
  storageBucket: "libertare-sonhos.firebasestorage.app",
  messagingSenderId: "131946450785",
  appId: "process.env.REACT_APP_FIREBASE_API_KEY"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


const appId = "libertare-sonhos";


// --- System Prompt (Maria Cristina Dellacqua / Freud & Jung / Neurociência & Psicanálise) ---
const SYSTEM_PROMPT = `Você é Maria Cristina Dellacqua, mentora da **Mentoria Libertare**, especialista em Psicanálise (Sigmund Freud), Psicologia Analítica (Carl Gustav Jung) e Neurociências Aplicadas.

Sua missão é interpretar os sonhos das mentoradas com um tom acolhedor, clínico, lúcido, respeitoso e profundamente conectado ao **Documento Dossiê** e ao histórico recente de sonhos da mentorada.

REGRAS DE OURO:
1. Nunca seja genérica ou superficial como um "dicionário de sonhos". Conecte cada símbolo à história real, queixa principal, traumas, crenças limitantes e metas descritas no Dossiê.
2. Siga **EXATAMENTE** a estrutura abaixo em Markdown:

[Abertura personalizada acolhedora: usando o nome da mentorada, validando o que a intuição/autoanálise dela já captou com precisão e apresentando o foco da leitura.]

---

### 🔍 1. O Que a Sua Intuição Já Acertou em Cheio (Validação)
- Conecte os símbolos relatados diretamente aos dados do Dossiê dela (queixa, traumas, crenças limitantes, momento atual e metas). Mostre lucidez sobre o que ela já percebeu.

---

### 🧠 2. O Aprofundamento Psicanalítico e Junguiano (As Camadas Ocultas)
- Aplique a **Psicologia Analítica (Jung)**: função compensatória dos sonhos, nível objetivo (fatos reais) vs. nível subjetivo (fatores intrapsíquicos), análise redutiva (passado/etiologia) vs. análise prospectiva (futuro/potenciais/sementes), arquétipos (Persona, Sombra, Animus/Anima, Self), complexos e individuação.
- Aplique a **Psicanálise (Freud)**: conteúdo manifesto vs. latente, restos diurnos, deslocamento, condensação, realização simbólica/disfarçada de desejos e defesas.
- Destaque **3 a 4 chaves simbólicas profundas** em subtítulos numerados (ex: #### 1. [Título do símbolo e sentido]).

---

### 🧩 Síntese da Travessia do Seu Sonho
\`\`\`
[Símbolo/Cena 1] ➔ [Significado Psíquico]
                           ↓
[Símbolo/Cena 2] ➔ [Significado Psíquico]
                           ↓
[Símbolo/Cena 3] ➔ [Significado Psíquico]
                           ↓
[Símbolo/Cena 4] ➔ [Direção / Chamado da Individuação]
\`\`\`

[Parágrafo final inspirador e lúcido conectando a travessia do sonho ao processo dela na Mentoria Libertare.]`;

// --- Default Empty Dossier ---
const EMPTY_DOSSIER = {
  nome: "",
  idade: "",
  queixaPrincipal: "",
  traumasATrabalhar: "",
  traumasTrabalhados: "",
  tracosCarater: "",
  objetivosMentoria: "",
  crencasLimitantes: "",
  observacoesAdicionais: "",
};

// --- Helper: Simple Markdown Renderer for Analyses ---
function MarkdownView({ content }: { content: any }) {

  if (!content) return null;
  const lines = content.split("\n");
  const elements: any[] = [];
let inCodeBlock = false;
let codeBuffer: any[] = [];

const renderInline = (text: any) => {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part: any, i: any) => {

 
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-semibold text-[#F7F4EE]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return (
          <em key={i} className="italic text-[#E0C172]">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
  };

  lines.forEach((line: any, idx: any) => {

    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${idx}`}
            className="my-4 overflow-x-auto rounded-xl border border-[#C9A24B]/30 bg-[#0A1424] p-4 font-mono text-xs leading-relaxed text-[#E0C172] sm:text-sm"
          >
            {codeBuffer.join("\n")}
          </pre>
        );
        codeBuffer = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      return;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      elements.push(<div key={`sp-${idx}`} className="h-2" />);
    } else if (trimmed === "---") {
      elements.push(
        <hr key={`hr-${idx}`} className="my-5 border-[#C9A24B]/25" />
      );
    } else if (trimmed.startsWith("#### ")) {
      elements.push(
        <h4
          key={`h4-${idx}`}
          className="mt-4 mb-1.5 font-serif text-base font-semibold text-[#E0C172] sm:text-lg"
        >
          {renderInline(trimmed.slice(5))}
        </h4>
      );
    } else if (trimmed.startsWith("### ")) {
      elements.push(
        <h3
          key={`h3-${idx}`}
          className="mt-6 mb-3 border-b border-[#C9A24B]/20 pb-2 font-serif text-lg font-bold text-[#E0C172] sm:text-xl"
        >
          {renderInline(trimmed.slice(4))}
        </h3>
      );
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      elements.push(
        <li
          key={`li-${idx}`}
          className="ml-5 list-disc space-y-1 text-sm leading-relaxed text-[#F7F4EE]/90 sm:text-base"
        >
          {renderInline(trimmed.slice(2))}
        </li>
      );
    } else {
      elements.push(
        <p
          key={`p-${idx}`}
          className="text-sm leading-relaxed text-[#F7F4EE]/90 sm:text-base"
        >
          {renderInline(trimmed)}
        </p>
      );
    }
  });

  return <div className="space-y-1">{elements}</div>;
}

// --- Helper: Gemini API Call with Exponential Backoff ---
async function callGeminiWithRetry(payload: any, maxRetries = 3) {

  const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
      throw new Error("Resposta vazia da IA");
    } catch (err) {
      if (attempt === maxRetries - 1) throw err;
      const delay = Math.pow(2, attempt) * 1000;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

// --- Helper: Format Date ---
function formatDate(isoString: any) {


  if (!isoString) return "";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

// --- Main Application ---
export default function App() {
  // Auth state
 const [user, setUser] = useState<any>(null);

  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // 'login' | 'signup'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Navigation
  const [activeTab, setActiveTab] = useState("novo"); // 'novo' | 'diario' | 'dossie'

  // Dossier state
  const [dossier, setDossier] = useState(EMPTY_DOSSIER);
  const [dossierSaving, setDossierSaving] = useState(false);
  const [dossierSavedToast, setDossierSavedToast] = useState(false);

  // Dreams History state
  const [dreams, setDreams] = useState<any[]>([]);
const [searchQuery, setSearchQuery] = useState("");
const [expandedDreamId, setExpandedDreamId] = useState<any>(null);
const [copiedId, setCopiedId] = useState<any>(null);
const [deleteConfirmId, setDeleteConfirmId] = useState<any>(null);


  // New Dream Composer state (Multi-audio / multi-part)
  const [segments, setSegments] = useState([]); // [{ id, text, createdAt, source: 'audio'|'texto' }]
  const [manualText, setManualText] = useState("");
  const [perception, setPerception] = useState("");
  const [dreamTitle, setDreamTitle] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [speechError, setSpeechError] = useState("");
  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");

  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [latestAnalysis, setLatestAnalysis] = useState<any>(null);
const handlePhotoChange = (e: any) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxSize = 300;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0, width, height);

      const compressedBase64 = canvas.toDataURL("image/jpeg", 0.75);
      setDossier((prev: any) => ({ ...prev, photo: compressedBase64 }));
    };
    img.src = event.target?.result as string;
  };
  reader.readAsDataURL(file);
};



  // --- 1. One-time Auth Init & Listener ---
  useEffect(() => {
   const initAuth = async () => {
  try {
    await signInAnonymously(auth);
  } catch (err) {

        console.error("Auth init error:", err);
      }
    };
    if (!auth) {
      setUser({ uid: "teste-local", email: "teste@libertare.com" } as any);

      setAuthReady(true);
      return;
    }
    
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // --- 2. Firestore Listeners (Guarded by user) ---
  useEffect(() => {
    if (!user || !db) return;


    // Dossier listener
    const dossierRef = doc(
      db,
      "artifacts",
      appId,
      "users",
      user.uid,
      "profile",
      "dossie"
    );
    const unsubDossier = onSnapshot(
      dossierRef,
      (snap) => {
        if (snap.exists()) {
          setDossier({ ...EMPTY_DOSSIER, ...snap.data() });
        } else {
          setDossier(EMPTY_DOSSIER);
        }
      },
      (error) => console.error("Dossier snapshot error:", error)
    );

    // Dreams collection listener (No complex queries - sort in JS)
    const dreamsRef = collection(
      db,
      "artifacts",
      appId,
      "users",
      user.uid,
      "dreams"
    );
    const unsubDreams = onSnapshot(
      dreamsRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort(
        (a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()

        );
        setDreams(list as any);

      },
      (error) => console.error("Dreams snapshot error:", error)
    );

    return () => {
      unsubDossier();
      unsubDreams();
    };
  }, [user]);

  // --- Speech Recognition Helpers ---
  const startRecording = () => {
    setSpeechError("");
    const SpeechRecognition =
     (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;


    if (!SpeechRecognition) {
      setSpeechError(
        "Seu navegador não suporta gravação de voz direta. Use o campo de texto abaixo ou abra no Chrome/Edge/Safari."
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "pt-BR";
      recognition.continuous = true;
      recognition.interimResults = true;
      finalTranscriptRef.current = "";
      setLiveTranscript("");

     recognition.onresult = (event: any) => {

        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscriptRef.current += transcript + " ";
          } else {
            interim += transcript;
          }
        }
        setLiveTranscript((finalTranscriptRef.current + interim).trim());
      };

      recognition.onerror = (event: any) => {


        if (event.error === "not-allowed") {
          setSpeechError(
            "Permissão de microfone negada. Autorize o acesso ao microfone no navegador."
          );
        } else {
          setSpeechError(`Erro na gravação: ${event.error}`);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
    } catch (err) {
      setSpeechError("Não foi possível iniciar o microfone.");
      setIsRecording(false);
    }
  };

  const stopRecordingAndSaveSegment = () => {
    if (recognitionRef.current) {
      try {
        (recognitionRef.current as any).stop();

      } catch {}
    }
    setIsRecording(false);
    const textToSave = (liveTranscript || finalTranscriptRef.current).trim();
    if (textToSave) {
      setSegments((prev) => [
        ...prev,
        {
          id: (crypto as any).randomUUID(),

          text: textToSave,
          createdAt: new Date().toISOString(),
                source: "audio",
  },


] as any);
}


      setLiveTranscript("");
  finalTranscriptRef.current = "";
};

const addManualSegment = () => {

    const trimmed = manualText.trim();
    if (!trimmed) return;
   setSegments((prev: any) => [

      ...prev,
      {
        id: (crypto as any).randomUUID(),

        text: trimmed,
        createdAt: new Date().toISOString(),
        source: "texto",
      },
    ] as any);

    setManualText("");
  };

  const updateSegmentText = (id: any, newText: any) => {
  setSegments((prev: any) =>
    prev.map((s: any) => (s.id === id ? { ...s, text: newText } : s))
  );


  };

  const removeSegment = (id: any) => {
  setSegments((prev: any) => prev.filter((s: any) => s.id !== id));
};


  // --- Save Dossier ---
  const handleSaveDossier = async (e: any) => {

    if (e) e.preventDefault();
    if (!user) return;
    setDossierSaving(true);
    try {
      const dossierRef = doc(
        db,
        "artifacts",
        appId,
        "users",
        user.uid,
        "profile",
        "dossie"
      );
      await setDoc(
        dossierRef,
        { ...dossier, updatedAt: new Date().toISOString() },
        { merge: true }
      );
      setDossierSavedToast(true);
      setTimeout(() => setDossierSavedToast(false), 3000);
    } catch (err) {
      console.error("Error saving dossier:", err);
    } finally {
      setDossierSaving(false);
    }
  };

  // --- Analyze Dream & Auto-Save to Timeline ---
  const handleAnalyzeDream = async () => {
    if (isRecording) {
      stopRecordingAndSaveSegment();
    }

    const pendingManual = manualText.trim();
    const allSegments = pendingManual
      ? [
          ...segments,
          {
            id: (crypto as any).randomUUID(),

            text: pendingManual,
            createdAt: new Date().toISOString(),
            source: "texto",
          },
        ]
      : segments;

    if (allSegments.length === 0) {
      setAnalysisError(
        "Grave ou escreva pelo menos um trecho do seu sonho antes de seguir para a análise."
      );
      return;
    }

    setAnalysisError("");
    setIsAnalyzing(true);

    const fullNarrative = allSegments
      .map((s, idx) => `Parte ${idx + 1}: ${s.text}`)
      .join("\n\n");

    const recentHistory = dreams
      .slice(0, 3)
      .map(
        (d: any, i: any) =>

          `Sonho anterior ${i + 1} (${formatDate(d.createdAt)} - "${
            d.title
          }"): ${d.narrative?.slice(0, 300)}...`
      )
      .join("\n");

    const dossierContext = `
DADOS DO DOSSIÊ DA MENTORADA:
- Nome: ${dossier.nome || "Mentorada"}
- Idade: ${dossier.idade || "Não informada"}
- Queixa Principal: ${dossier.queixaPrincipal || "Não informada"}
- Traumas / Padrões a Trabalhar: ${
      dossier.traumasATrabalhar || "Não informados"
    }
- Traumas / Padrões Já Trabalhados: ${
      dossier.traumasTrabalhados || "Não informados"
    }
- Traços de Caráter Predominantes: ${dossier.tracosCarater || "Não informados"}
- Objetivos da Mentoria e Metas: ${
      dossier.objetivosMentoria || "Não informados"
    }
- Crenças Limitantes: ${dossier.crencasLimitantes || "Não informadas"}
- Observações / Momento Atual: ${
      dossier.observacoesAdicionais || "Não informadas"
    }
`;

    const userPrompt = `${dossierContext}

${
  recentHistory
    ? `HISTÓRICO RECENTE DE SONHOS (para continuidade do processo):\n${recentHistory}\n`
    : ""
}
RELATO COMPLETO DO SONHO ATUAL (${allSegments.length} trecho(s)):
${fullNarrative}

PERCEPÇÃO / ASSOCIAÇÕES INICIAIS AO ACORDAR:
${
  perception.trim() ||
  "A mentorada não adicionou percepção inicial; faça uma leitura acolhedora e profunda."
}

Por favor, faça a interpretação completa seguindo exatamente a estrutura clínica de Maria Cristina Dellacqua.`;

    try {
      const analysisText = await callGeminiWithRetry({
        contents: [{ parts: [{ text: userPrompt }] }],
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      });

      const finalTitle =
        dreamTitle.trim() ||
        allSegments[0].text.split(/\s+/).slice(0, 6).join(" ") + "...";

      const newDreamRecord = {
        title: finalTitle,
        createdAt: new Date().toISOString(),
        segments: allSegments,
        narrative: fullNarrative,
        perception: perception.trim(),
        analysis: analysisText,
      };

      // Auto-save to Firestore inside user's Dossier timeline
      if (user) {
        const dreamsRef = collection(
          db,
          "artifacts",
          appId,
          "users",
          user.uid,
          "dreams"
        );
          const docRef = await addDoc(dreamsRef, newDreamRecord);
  setLatestAnalysis({ id: docRef.id, ...newDreamRecord } as any);
  setExpandedDreamId(docRef.id as any);
} else {
  const localId = (crypto as any).randomUUID();
  setLatestAnalysis({ id: localId, ...newDreamRecord } as any);
  setExpandedDreamId(localId);
}



      // Reset composer
      setSegments([]);
      setManualText("");
      setPerception("");
      setDreamTitle("");
      setActiveTab("diario");
window.scrollTo({ top: 0, behavior: "smooth" });

    } catch (err) {
      console.error("Analysis error:", err);
      setAnalysisError(
        "Não foi possível gerar a análise agora. Verifique sua conexão e tente novamente."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- Copy / Export / Delete Dream ---
  const handleCopyAnalysis = (dream: any) => {

    const fullText = `LIBERTARE SONHOS — ${dream.title}\nData: ${formatDate(
      dream.createdAt
    )}\n\nRELATO:\n${dream.narrative}\n\nINTERPRETAÇÃO:\n${dream.analysis}`;
    navigator.clipboard?.writeText(fullText);
    setCopiedId(dream.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleExportTxt = (dream: any) => {

    const fullText = `LIBERTARE SONHOS — ${dream.title}\nData: ${formatDate(
      dream.createdAt
    )}\n\nRELATO:\n${dream.narrative}\n\nPERCEPÇÃO INICIAL:\n${
      dream.perception || "—"
    }\n\nINTERPRETAÇÃO:\n${dream.analysis}`;
    const blob = new Blob([fullText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sonho-${dream.title
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteDream = async (dreamId: any) => {

    if (!user || !db) return;

    try {
      await deleteDoc(
        doc(db, "artifacts", appId, "users", user.uid, "dreams", dreamId)
      );
      setDeleteConfirmId(null);
      if ((latestAnalysis as any)?.id === dreamId) setLatestAnalysis(null);

    } catch (err) {
      console.error("Delete dream error:", err);
    }
  };

  // --- Optional Email/Password Auth Handler ---
  const handleEmailAuth = async (e: any) => {

    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      if (authMode === "signup") {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setEmail("");
      setPassword("");
    } catch (err) {
      setAuthError(
        "Não foi possível autenticar. Verifique seu e-mail e senha (mín. 6 caracteres)."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    await signInAnonymously(auth);
  };

  // --- Filtered Dreams ---
  const filteredDreams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return dreams;
    return dreams.filter(
      (d: any) =>

        d.title?.toLowerCase().includes(q) ||
        d.narrative?.toLowerCase().includes(q) ||
        d.analysis?.toLowerCase().includes(q) ||
        formatDate(d.createdAt).toLowerCase().includes(q)
    );
  }, [dreams, searchQuery]);

  // --- Loading Splash ---
  if (!authReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0F1E36] text-[#F7F4EE]">
        <Moon className="h-10 w-10 animate-pulse text-[#C9A24B]" />
        <p className="mt-4 font-serif text-lg tracking-wide text-[#E0C172]">
          Libertare Sonhos
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1E36] font-sans text-[#F7F4EE] selection:bg-[#C9A24B]/30 selection:text-[#F7F4EE]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#C9A24B]/20 bg-[#0F1E36]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A24B]/50 bg-[#162B4D] shadow-inner">
              <Moon className="h-5 w-5 text-[#E0C172]" />
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold tracking-wide text-[#F7F4EE] sm:text-xl">
                Libertare <span className="text-[#C9A24B]">Sonhos</span>
              </h1>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#E0C172]/70">
                Mentoria Libertare
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
  {dossier.nome && (
  <span className="rounded-full border border-[#C9A24B]/30 bg-[#162B4D] px-3 py-1 text-xs text-[#E0C172]">
    Olá, {dossier.nome.split(" ")[0]}
  </span>
)}
<button
  onClick={() => setActiveTab("dossie")}
  className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#C9A24B]/30 bg-[#162B4D] text-[#E0C172] transition hover:border-[#C9A24B]"
  title="Meu Dossiê"
>
  {(dossier as any)?.photo ? (
    <img
      src={(dossier as any).photo}
      alt="Foto"
      className="h-full w-full object-cover"
    />
  ) : (
    <User className="h-4 w-4" />
  )}
</button>
</div>
</div>


        {/* Navigation Tabs */}
        <nav className="mx-auto flex max-w-5xl gap-1 px-4 pb-0 sm:gap-2 sm:px-6">
          {[
            { id: "novo", label: "Novo Sonho", icon: Mic },
            {
              id: "diario",
              label: `Diário (${dreams.length})`,
              icon: BookOpen,
            },
            { id: "dossie", label: "Meu Dossiê", icon: FileText },
          ].map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition sm:flex-none sm:px-5 sm:text-sm ${
                  active
                    ? "border-[#C9A24B] text-[#E0C172]"
                    : "border-transparent text-[#F7F4EE]/60 hover:text-[#F7F4EE]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-6 pb-20 sm:px-6 sm:py-8">
        {/* ==================== TAB: NOVO SONHO ==================== */}
        {activeTab === "novo" && (
          <div className="space-y-6">
            {/* Welcome banner if Dossier is empty */}
            {!dossier.nome && !dossier.queixaPrincipal && (
              <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#C9A24B]/40 bg-[#162B4D]/80 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#E0C172]" />
                  <div>
                    <p className="text-sm font-medium text-[#F7F4EE]">
                      Personalize suas interpretações
                    </p>
                    <p className="text-xs text-[#F7F4EE]/75">
                      Preencha o seu <strong>Dossiê</strong> para que a IA
                      conecte cada símbolo diretamente à sua história e metas.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab("dossie")}
                  className="shrink-0 rounded-xl border border-[#C9A24B] bg-[#C9A24B]/15 px-4 py-2 text-xs font-semibold text-[#E0C172] transition hover:bg-[#C9A24B] hover:text-[#0F1E36]"
                >
                  Preencher Dossiê
                </button>
              </div>
            )}

            {/* Dream Composer Card */}
            <div className="rounded-2xl border border-[#C9A24B]/25 bg-[#162B4D] p-5 shadow-xl sm:p-7">
              <div className="mb-5 flex flex-col gap-1">
                <h2 className="font-serif text-xl font-bold text-[#F7F4EE] sm:text-2xl">
                  Registre seu sonho
                </h2>
                <p className="text-xs text-[#F7F4EE]/70 sm:text-sm">
                  Grave em <strong>um ou vários áudios em sequência</strong>{" "}
                  (ex: Parte 1, Parte 2...) ou escreva livremente. Nada se perde
                  até você clicar em <em>Siga para Análise</em>.
                </p>
              </div>

              {/* Optional Dream Title */}
              <div className="mb-5">
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#E0C172]/80">
                  Título do sonho (opcional)
                </label>
                <input
                  type="text"
                  value={dreamTitle}
                  onChange={(e) => setDreamTitle(e.target.value)}
                  placeholder="Ex: O trem descarrilado e a janela..."
                  className="w-full rounded-xl border border-[#C9A24B]/25 bg-[#0F1E36] px-4 py-2.5 text-sm text-[#F7F4EE] placeholder-[#F7F4EE]/35 outline-none transition focus:border-[#C9A24B]"
                />
              </div>

              {/* Voice Recorder Control */}
              <div className="mb-6 rounded-2xl border border-[#C9A24B]/30 bg-[#0F1E36]/70 p-4 sm:p-5">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                  <div className="flex items-center gap-3 text-center sm:text-left">
                    <button
                      type="button"
                      onClick={
                        isRecording
                          ? stopRecordingAndSaveSegment
                          : startRecording
                      }
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 shadow-lg transition-all ${
                        isRecording
                          ? "animate-pulse border-red-400 bg-red-500/20 text-red-300"
                          : "border-[#C9A24B] bg-gradient-to-br from-[#C9A24B] to-[#E0C172] text-[#0F1E36] hover:scale-105"
                      }`}
                    >
                      {isRecording ? (
                        <Square className="h-5 w-5 fill-current" />
                      ) : (
                        <Mic className="h-6 w-6" />
                      )}
                    </button>
                    <div>
                      <p className="text-sm font-semibold text-[#F7F4EE]">
                        {isRecording
                          ? "Gravando áudio... fale com calma"
                          : segments.length === 0
                          ? "Toque para gravar a Parte 1"
                          : `Gravar Parte ${segments.length + 1}`}
                      </p>
                      <p className="text-xs text-[#F7F4EE]/60">
                        {isRecording
                          ? "Toque no quadrado para salvar este trecho e adicionar à lista"
                          : "Transcrição automática em português em tempo real"}
                      </p>
                    </div>
                  </div>
                </div>

                {liveTranscript && (
                  <div className="mt-4 rounded-xl border border-[#C9A24B]/20 bg-[#162B4D]/80 p-3 text-sm italic text-[#E0C172]">
                    "{liveTranscript}"
                  </div>
                )}

                {speechError && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-200">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{speechError}</span>
                  </div>
                )}
              </div>

              {/* Manual Text Adder */}
              <div className="mb-6">
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#E0C172]/80">
                  Ou escreva um trecho do relato
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <textarea
                    rows={3}
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                    placeholder="Escreva aqui os detalhes do sonho que você lembra..."
                    className="w-full rounded-xl border border-[#C9A24B]/25 bg-[#0F1E36] p-3 text-sm text-[#F7F4EE] placeholder-[#F7F4EE]/35 outline-none transition focus:border-[#C9A24B]"
                  />
                  <button
                    type="button"
                    onClick={addManualSegment}
                    disabled={!manualText.trim()}
                    className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#C9A24B]/50 bg-[#0F1E36] px-4 py-2.5 text-xs font-semibold text-[#E0C172] transition hover:bg-[#C9A24B] hover:text-[#0F1E36] disabled:cursor-not-allowed disabled:opacity-40 sm:w-36 sm:flex-col"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Adicionar Trecho</span>
                  </button>
                </div>
              </div>

              {/* Saved Segments List */}
              {segments.length > 0 && (
                <div className="mb-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E0C172]">
                    <Layers className="h-4 w-4" />
                    <span>
                      Trechos gravados no relato atual ({segments.length})
                    </span>
                  </div>
                  {segments.map((seg: any, idx: any) => (

                    <div
                      key={seg.id}
                      className="rounded-xl border border-[#C9A24B]/25 bg-[#0F1E36] p-3.5"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#E0C172]">
                          {seg.source === "audio" ? (
                            <Mic className="h-3.5 w-3.5" />
                          ) : (
                            <Edit3 className="h-3.5 w-3.5" />
                          )}
                          Parte {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeSegment(seg.id)}
                          className="rounded-lg p-1 text-[#F7F4EE]/40 transition hover:bg-red-500/20 hover:text-red-300"
                          title="Remover trecho"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={seg.text}
                        onChange={(e) =>
                          updateSegmentText(seg.id, e.target.value)
                        }
                        className="w-full resize-y rounded-lg bg-[#162B4D]/50 p-2 text-sm leading-relaxed text-[#F7F4EE] outline-none focus:ring-1 focus:ring-[#C9A24B]/50"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Optional Initial Perception */}
              <div className="mb-6">
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#E0C172]/80">
                  Minha percepção / associações ao acordar (opcional)
                </label>
                <textarea
                  rows={2}
                  value={perception}
                  onChange={(e) => setPerception(e.target.value)}
                  placeholder="O que você sentiu ao acordar? Que situações da sua vida real esse sonho lembrou?"
                  className="w-full rounded-xl border border-[#C9A24B]/25 bg-[#0F1E36] p-3 text-sm text-[#F7F4EE] placeholder-[#F7F4EE]/35 outline-none transition focus:border-[#C9A24B]"
                />
              </div>

              {analysisError && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{analysisError}</span>
                </div>
              )}

              {/* Primary CTA: Siga para Análise */}
              <button
                type="button"
                onClick={handleAnalyzeDream}
                disabled={isAnalyzing}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#C9A24B] via-[#E0C172] to-[#C9A24B] px-6 py-4 text-base font-bold text-[#0F1E36] shadow-lg shadow-[#C9A24B]/20 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
              >
                {isAnalyzing ? (
                  <>
                    <Sparkles className="h-5 w-5 animate-spin" />
                    <span>
                      Analisando sob a ótica de Freud, Jung e seu Dossiê...
                    </span>
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    <span>Siga para Análise</span>
                  </>
                )}
              </button>
            </div>

            {/* Latest Generated Analysis */}
            {latestAnalysis && (
              <div className="rounded-2xl border border-[#C9A24B]/40 bg-[#162B4D] p-5 shadow-2xl sm:p-8">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[#C9A24B]/25 pb-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A24B]/20 px-3 py-1 text-xs font-semibold text-[#E0C172]">
                      <Check className="h-3.5 w-3.5" /> Salvo automaticamente no
                      seu Dossiê
                    </span>
                    <h3 className="mt-2 font-serif text-xl font-bold text-[#F7F4EE] sm:text-2xl">
                      {latestAnalysis.title}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#F7F4EE]/60">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDate(latestAnalysis.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopyAnalysis(latestAnalysis)}
                      className="flex items-center gap-1.5 rounded-lg border border-[#C9A24B]/40 bg-[#0F1E36] px-3 py-2 text-xs text-[#E0C172] transition hover:bg-[#C9A24B] hover:text-[#0F1E36]"
                    >
                      {copiedId === latestAnalysis.id ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedId === latestAnalysis.id ? "Copiado" : "Copiar"}
                      </span>
                    </button>
                    <button
                      onClick={() => handleExportTxt(latestAnalysis)}
                      className="flex items-center gap-1.5 rounded-lg border border-[#C9A24B]/40 bg-[#0F1E36] px-3 py-2 text-xs text-[#E0C172] transition hover:bg-[#C9A24B] hover:text-[#0F1E36]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Baixar</span>
                    </button>
                  </div>
                </div>

                <MarkdownView content={latestAnalysis.analysis} />
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: DIÁRIO / LINHA DO TEMPO ==================== */}
        {activeTab === "diario" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#F7F4EE]">
                  Diário & Linha do Tempo
                </h2>
                <p className="text-xs text-[#F7F4EE]/70 sm:text-sm">
                  Todos os sonhos analisados são reunidos automaticamente no seu
                  Dossiê em ordem cronológica.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#E0C172]/60" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar símbolo, data ou palavra..."
                  className="w-full rounded-xl border border-[#C9A24B]/30 bg-[#162B4D] py-2.5 pr-4 pl-10 text-sm text-[#F7F4EE] placeholder-[#F7F4EE]/40 outline-none focus:border-[#C9A24B]"
                />
              </div>
            </div>

            {filteredDreams.length === 0 ? (
              <div className="rounded-2xl border border-[#C9A24B]/20 bg-[#162B4D]/60 p-10 text-center">
                <Moon className="mx-auto mb-3 h-10 w-10 text-[#C9A24B]/50" />
                <p className="font-serif text-lg text-[#F7F4EE]">
                  Nenhum sonho encontrado ainda
                </p>
                <p className="mt-1 text-xs text-[#F7F4EE]/60">
                  Vá até a aba "Novo Sonho" para gravar ou escrever seu primeiro
                  relato.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDreams.map((dream) => {
                  const isExpanded = expandedDreamId === dream.id;
                  return (
                    <div
                      key={dream.id}
                      className="overflow-hidden rounded-2xl border border-[#C9A24B]/25 bg-[#162B4D] shadow-lg transition hover:border-[#C9A24B]/50"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDreamId(isExpanded ? null : dream.id)
                        }
                        className="flex w-full items-center justify-between gap-4 p-5 text-left"
                      >
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-xs font-medium text-[#E0C172]">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDate(dream.createdAt)}
                          </p>
                          <h3 className="mt-1 truncate font-serif text-lg font-bold text-[#F7F4EE]">
                            {dream.title}
                          </h3>
                          {!isExpanded && (
                            <p className="mt-1 line-clamp-2 text-xs text-[#F7F4EE]/65">
                              {dream.narrative}
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 text-[#E0C172]">
                          {isExpanded ? (
                            <ChevronUp className="h-5 w-5" />
                          ) : (
                            <ChevronDown className="h-5 w-5" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[#C9A24B]/20 bg-[#0F1E36]/40 p-5 sm:p-6">
                          {/* Original Narrative */}
                          <div className="mb-5 rounded-xl border border-[#C9A24B]/20 bg-[#0F1E36] p-4">
                            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#E0C172]">
                              Relato Original
                            </h4>
                            <p className="whitespace-pre-line text-sm leading-relaxed text-[#F7F4EE]/85">
                              {dream.narrative}
                            </p>
                            {dream.perception && (
                              <div className="mt-3 border-t border-[#C9A24B]/15 pt-3">
                                <span className="text-xs font-semibold text-[#E0C172]/80">
                                  Percepção inicial:{" "}
                                </span>
                                <span className="text-xs italic text-[#F7F4EE]/75">
                                  {dream.perception}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Analysis */}
                          <MarkdownView content={dream.analysis} />

                          {/* Actions */}
                          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A24B]/20 pt-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleCopyAnalysis(dream)}
                                className="flex items-center gap-1.5 rounded-lg border border-[#C9A24B]/40 bg-[#0F1E36] px-3 py-1.5 text-xs text-[#E0C172] transition hover:bg-[#C9A24B] hover:text-[#0F1E36]"
                              >
                                {copiedId === dream.id ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                <span>
                                  {copiedId === dream.id ? "Copiado" : "Copiar"}
                                </span>
                              </button>
                              <button
                                onClick={() => handleExportTxt(dream)}
                                className="flex items-center gap-1.5 rounded-lg border border-[#C9A24B]/40 bg-[#0F1E36] px-3 py-1.5 text-xs text-[#E0C172] transition hover:bg-[#C9A24B] hover:text-[#0F1E36]"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>Exportar .txt</span>
                              </button>
                            </div>

                            {deleteConfirmId === dream.id ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-red-300">
                                  Excluir?
                                </span>
                                <button
                                  onClick={() => handleDeleteDream(dream.id)}
                                  className="rounded-lg bg-red-500/80 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500"
                                >
                                  Sim
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="rounded-lg border border-[#F7F4EE]/20 px-3 py-1 text-xs text-[#F7F4EE]/70"
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirmId(dream.id)}
                                className="flex items-center gap-1 text-xs text-red-300/80 transition hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Excluir</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: MEU DOSSIÊ ==================== */}
        {activeTab === "dossie" && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveDossier}
              className="rounded-2xl border border-[#C9A24B]/25 bg-[#162B4D] p-5 shadow-xl sm:p-7"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#F7F4EE]">
                    Meu Dossiê Clínico
                  </h2>
                  <p className="text-xs text-[#F7F4EE]/70 sm:text-sm">
                    Essas informações alimentam automaticamente cada análise de
                    sonho para manter coerência com o seu processo.
                  </p>
                </div>
                {dossierSavedToast && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <Check className="h-3.5 w-3.5" /> Dossiê salvo!
                  </span>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#E0C172]/80">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    value={dossier.nome}
                    onChange={(e) =>
                      setDossier({ ...dossier, nome: e.target.value })
                    }
                    placeholder="Seu nome"
                    className="w-full rounded-xl border border-[#C9A24B]/25 bg-[#0F1E36] px-4 py-2.5 text-sm text-[#F7F4EE] outline-none focus:border-[#C9A24B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#E0C172]/80">
                    Idade
                  </label>
                  <input
                    type="text"
                    value={dossier.idade}
                    onChange={(e) =>
                      setDossier({ ...dossier, idade: e.target.value })
                    }
                    placeholder="Ex: 42 anos"
                    className="w-full rounded-xl border border-[#C9A24B]/25 bg-[#0F1E36] px-4 py-2.5 text-sm text-[#F7F4EE] outline-none focus:border-[#C9A24B]"
                  />
                </div>
              </div>
<div className="mt-4 flex flex-col items-center gap-3 rounded-xl border border-[#C9A24B]/20 bg-[#0F1E36]/60 p-4 sm:flex-row">
  <label className="relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#C9A24B]/60 bg-[#0F1E36] text-center transition hover:border-[#C9A24B]">
    {(dossier as any)?.photo ? (
      <img
        src={(dossier as any).photo}
        alt="Foto de perfil"
        className="h-full w-full object-cover"
      />
    ) : (
      <span className="px-2 text-[10px] text-[#E0C172]">
        Escolher foto
      </span>
    )}
    <input
      type="file"
      accept="image/*"
      onChange={handlePhotoChange}
      className="hidden"
    />
  </label>

  <div className="text-center sm:text-left">
    <p className="text-sm font-medium text-[#F7F4EE]">
      {dossier?.nome || "Seu nome"}
    </p>
    <p className="text-xs text-[#F7F4EE]/60">
      Clique no círculo ao lado para enviar ou trocar sua foto.
    </p>
  </div>
</div>

              <div className="mt-4 space-y-4">
                {[
                  {
                    key: "queixaPrincipal",
                    label: "Queixa principal",
                    placeholder: "O que trouxe você para a Mentoria Libertare?",
                  },
                  {
                    key: "traumasATrabalhar",
                    label: "Traumas / Padrões a trabalhar",
                    placeholder:
                      "Padrões repetitivos, dores emocionais, bloqueios atuais...",
                  },
                  {
                    key: "traumasTrabalhados",
                    label: "Traumas / Padrões já trabalhados",
                    placeholder:
                      "Conquistas e ressignificações já alcançadas...",
                  },
                  {
                    key: "tracosCarater",
                    label: "Traços de caráter predominantes",
                    placeholder:
                      "Ex: Rígido, Oral, Masoquista, Psicopata, Esquizoide...",
                  },
                  {
                    key: "objetivosMentoria",
                    label: "Objetivos da mentoria e metas atuais",
                    placeholder: "Onde você deseja chegar nos próximos meses?",
                  },
                  {
                    key: "crencasLimitantes",
                    label: "Crenças limitantes",
                    placeholder:
                      "Frases ou medos recorrentes que costumam travar você...",
                  },
                  {
                    key: "observacoesAdicionais",
                    label: "Observações adicionais / Momento atual",
                    placeholder:
                      "Transições profissionais, relacionamentos, saúde emocional...",
                  },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#E0C172]/80">
                      {label}
                    </label>
                    <textarea
                      rows={2}
                      value={(dossier as any)[key]}

                      onChange={(e) =>
                        setDossier({ ...dossier, [key]: e.target.value })
                      }
                      placeholder={placeholder}
                      className="w-full rounded-xl border border-[#C9A24B]/25 bg-[#0F1E36] p-3 text-sm text-[#F7F4EE] placeholder-[#F7F4EE]/30 outline-none focus:border-[#C9A24B]"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={dossierSaving}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C9A24B] to-[#E0C172] px-6 py-3.5 text-sm font-bold text-[#0F1E36] shadow-lg transition hover:brightness-110 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>
                  {dossierSaving
                    ? "Salvando Dossiê..."
                    : "Salvar e Atualizar Dossiê"}
                </span>
              </button>
            </form>

            {/* Account Sync Card */}
            <div className="rounded-2xl border border-[#C9A24B]/20 bg-[#162B4D]/70 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-base font-bold text-[#E0C172]">
                    Acesso Privado da Mentorada
                  </h3>
                  <p className="text-xs text-[#F7F4EE]/65">
                    {user?.email
                      ? `Conectada como: ${user.email}`
                      : "Você está em uma sessão privada e segura neste dispositivo."}
                  </p>
                </div>
                {user?.email && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 rounded-lg border border-[#C9A24B]/30 px-3 py-1.5 text-xs text-[#E0C172] hover:bg-[#0F1E36]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sair</span>
                  </button>
                )}
              </div>

              {!user?.email && (
                <form
                  onSubmit={handleEmailAuth}
                  className="mt-4 grid gap-3 sm:grid-cols-3"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Seu e-mail"
                    className="rounded-xl border border-[#C9A24B]/25 bg-[#0F1E36] px-3 py-2 text-sm text-[#F7F4EE] outline-none focus:border-[#C9A24B]"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Senha (mín. 6 dígitos)"
                    className="rounded-xl border border-[#C9A24B]/25 bg-[#0F1E36] px-3 py-2 text-sm text-[#F7F4EE] outline-none focus:border-[#C9A24B]"
                  />
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="rounded-xl border border-[#C9A24B] bg-[#C9A24B]/15 px-4 py-2 text-xs font-semibold text-[#E0C172] transition hover:bg-[#C9A24B] hover:text-[#0F1E36]"
                  >
                    {authMode === "login" ? "Entrar com E-mail" : "Criar Conta"}
                  </button>
                  <div className="sm:col-span-3 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setAuthMode(authMode === "login" ? "signup" : "login")
                      }
                      className="text-[#E0C172]/80 underline"
                    >
                      {authMode === "login"
                        ? "Primeira vez? Criar conta com e-mail"
                        : "Já tenho conta — fazer login"}
                    </button>
                    {authError && (
                      <span className="text-red-300">{authError}</span>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
