"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  MessageSquareText,
  Plus,
  History,
  X,
  Sparkles,
  UserRound,
  ClipboardList,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useChatHistory, type ChatMessage } from "@/lib/chat/use-chat-history";
import { Button } from "@/components/ui/button";
import { useCompany } from "@/lib/companies/context";

const suggestions = [
  {
    title: "Organizar las llegadas",
    prompt: "Ayúdame a organizar las llegadas del día",
    icon: CalendarDays,
  },
  {
    title: "Dar la bienvenida",
    prompt: "Redacta un mensaje de bienvenida para un huésped",
    icon: MessageSquareText,
  },
  {
    title: "Preparar un alojamiento",
    prompt: "Crea una lista para preparar un alojamiento",
    icon: ClipboardList,
  },
];

function demoReply(prompt: string) {
  const text = prompt
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (/bienvenida|mensaje|redacta/.test(text))
    return {
      text: "Aquí tienes un borrador de bienvenida para adaptar antes de enviarlo:",
      quote:
        "¡Hola, [nombre]! Te esperamos en [alojamiento] el [fecha]. La entrada está disponible desde las [hora]. Cuando sepas tu hora aproximada de llegada, compártela con nosotros para preparar tu recibimiento. ¡Buen viaje!",
      items: [],
    };
  if (/alojamiento|preparar|limpieza/.test(text))
    return {
      text: "Esta es una lista de ejemplo para preparar un alojamiento:",
      items: [
        "Revisar la limpieza, la ropa de cama y las toallas.",
        "Comprobar el agua caliente, la iluminación y el Wi-Fi.",
        "Preparar las llaves y las indicaciones de acceso.",
        "Confirmar que los servicios anunciados estén disponibles.",
      ],
    };
  if (/llegada|dia|reserva/.test(text))
    return {
      text: "Puedes organizar las llegadas con esta guía de ejemplo:",
      items: [
        "Revisar las reservas confirmadas y sus horarios de llegada.",
        "Confirmar el número de adultos y niños de cada reserva.",
        "Coordinar la preparación de cada alojamiento.",
        "Tener a mano los datos de contacto y las indicaciones de acceso.",
      ],
    };
  return {
    text: "Esta es una respuesta de demostración. El chat está preparado para ayudarte con reservas, alojamientos y mensajes a huéspedes. Puedes probar una de las sugerencias para ver un ejemplo de conversación.",
    items: [],
  };
}
export function AdminChat() {
  const company = useCompany();
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const history = useChatHistory();
  const [chatId, setChatId] = useState<string | null>(null);
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [saveError, setSaveError] = useState("");
  const recent = history.chats.filter((chat) =>
    chat.title
      .toLocaleLowerCase("es")
      .includes(query.trim().toLocaleLowerCase("es")),
  );
  const input = useRef<HTMLTextAreaElement>(null);
  const conversation = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (conversation.current)
      conversation.current.scrollTop = messages.length
        ? conversation.current.scrollHeight
        : 0;
  }, [messages]);
  async function send(value = draft) {
    const text = value.trim();
    if (!text || sending.current) return;
    sending.current = true;
    setBusy(true);
    const id = chatId ?? crypto.randomUUID();
    setChatId(id);
    const next: ChatMessage[] = [
      ...messages,
      { role: "user", text },
      { role: "assistant", ...demoReply(text) },
    ];
    setMessages(next);
    setDraft("");
    setSaveError("");
    try {
      await history.save({
        id,
        title: next[0].text.slice(0, 100),
        updatedAt: new Date().toISOString(),
        messages: next,
      });
    } catch {
      setSaveError(
        "La conversación sigue abierta, pero no pudimos guardarla en Chats recientes.",
      );
    } finally {
      sending.current = false;
      setBusy(false);
    }
    input.current?.focus();
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    send();
  }
  return (
    <>
      <h1 className="sr-only">Chat</h1>
      <Dialog.Root open={recentOpen} onOpenChange={setRecentOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="property-delete-overlay" />
          <Dialog.Content className="chat-history-dialog">
            <div className="chat-history-heading">
              <Dialog.Title>Chats recientes</Dialog.Title>
              <Dialog.Close asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Cerrar chats recientes"
                >
                  <X size={20} />
                </Button>
              </Dialog.Close>
            </div>
            <Dialog.Description>
              Conversaciones guardadas para {company.name}.
            </Dialog.Description>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => {
                setChatId(null);
                setMessages([]);
                setDraft("");
                setSaveError("");
                setRecentOpen(false);
              }}
            >
              <Plus size={17} aria-hidden />
              Nueva conversación
            </Button>
            <input
              className="input"
              type="search"
              aria-label="Buscar chats recientes"
              placeholder="Buscar conversación…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {history.error && (
              <p role="alert" className="form-error">
                {history.error}
              </p>
            )}
            {!history.ready ? (
              <p role="status">Cargando conversaciones…</p>
            ) : !recent.length ? (
              <p className="chat-history-empty">
                {query
                  ? "No hay conversaciones que coincidan."
                  : "Tus conversaciones aparecerán aquí cuando envíes un mensaje."}
              </p>
            ) : (
              <ul className="chat-history-list">
                {recent.map((chat) => (
                  <li key={chat.id}>
                    <button
                      type="button"
                      disabled={busy}
                      aria-current={chatId === chat.id ? "true" : undefined}
                      onClick={() => {
                        setChatId(chat.id);
                        setMessages(chat.messages);
                        setDraft("");
                        setSaveError("");
                        setRecentOpen(false);
                      }}
                    >
                      <MessageSquareText size={18} aria-hidden />
                      <span>
                        <strong>{chat.title}</strong>
                        <small>
                          {new Intl.DateTimeFormat("es-CO", {
                            dateStyle: "medium",
                            timeStyle: "short",
                            timeZone: "America/Bogota",
                          }).format(new Date(chat.updatedAt))}
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <section
        className="panel assistant-chat"
        aria-label="Asistente de Hospedapp"
      >
        <header className="chat-panel-header">
          <div className="chat-assistant-identity">
            <span className="chat-symbol">
              <Sparkles size={21} aria-hidden="true" />
            </span>
            <div>
              <strong>Asistente de Hospedapp</strong>
              <span>{company.name}</span>
            </div>
          </div>
          <div className="chat-header-actions">
            <span className="chat-demo-badge">Vista de demostración</span>
            <Button variant="secondary" onClick={() => setRecentOpen(true)}>
              <History size={17} aria-hidden />
              Chats recientes
            </Button>
          </div>
        </header>
        <div className="chat-conversation" ref={conversation}>
          {!messages.length ? (
            <div className="chat-empty">
              <span className="chat-welcome-symbol">
                <Sparkles size={32} aria-hidden="true" />
              </span>
              <h2>¿En qué te puedo ayudar?</h2>
              <p>
                Un espacio para organizar tus reservas y cuidar cada estancia.
              </p>
              <div className="chat-suggestions">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion.title}
                    type="button"
                    onClick={() => send(suggestion.prompt)}
                  >
                    <suggestion.icon size={21} aria-hidden="true" />
                    <strong>{suggestion.title}</strong>
                    <span>
                      {suggestion.prompt}{" "}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div
              className="chat-messages"
              role="log"
              aria-label="Conversación"
              aria-live="polite"
              aria-relevant="additions"
            >
              {messages.map((message, index) => (
                <div
                  className={`chat-message chat-message-${message.role}`}
                  key={index}
                >
                  <span className="chat-message-avatar" aria-hidden="true">
                    {message.role === "user" ? (
                      <UserRound size={18} />
                    ) : (
                      <Sparkles size={18} />
                    )}
                  </span>
                  <div className="chat-message-body">
                    <span className="chat-message-author">
                      {message.role === "user"
                        ? "Tú"
                        : "Asistente · Respuesta de ejemplo"}
                    </span>
                    <p>{message.text}</p>
                    {message.quote && <blockquote>{message.quote}</blockquote>}
                    {!!message.items?.length && (
                      <ul>
                        {message.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <form className="chat-compose" onSubmit={submit}>
          {saveError && (
            <p className="form-error" role="alert">
              {saveError}
            </p>
          )}
          <div className="chat-input-wrap">
            <textarea
              ref={input}
              aria-label="Mensaje para el asistente"
              placeholder="Escribe tu mensaje…"
              value={draft}
              maxLength={2000}
              rows={2}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  send();
                }
              }}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!draft.trim() || busy}
              aria-label="Enviar mensaje"
            >
              <ArrowUp size={20} aria-hidden="true" />
            </Button>
          </div>
          <div className="chat-compose-note">
            <span>Respuestas de ejemplo. No consulta ni modifica datos.</span>
            <span>{draft.length}/2000</span>
          </div>
        </form>
      </section>
    </>
  );
}
