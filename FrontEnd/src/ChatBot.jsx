import React, { useState } from "react";
import { Commet } from "react-loading-indicators";
import { TbMessageChatbotFilled } from "react-icons/tb";
import { BiSolidSend } from "react-icons/bi";
import { HiXMark } from "react-icons/hi2";
import ai from "../assets/ai2.png";
import bot from "../assets/bot.png";
import user from "../assets/user.png";
import "./styles/ChatBot.css";

const ChatBot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [animationClass, setAnimationClass] = useState("");

  const handleChatBox = () => {
    if (isOpen) {
      setAnimationClass("fade-out");
      setTimeout(() => {
        setIsOpen(false);
      }, 500);
    } else {
      setIsOpen(true);
      setAnimationClass("fade-in");
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://436a8fb6ea0a.ngrok-free.app/stream",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: input }),
        }
      );

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let botText = "";
      setLoading(false);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const processedChunk = chunk.replace(/\./g, "\n");
        botText += processedChunk;
        setMessages((prev) => {
          const lastMessage = prev[prev.length - 1];
          if (lastMessage?.sender === "bot") {
            return [...prev.slice(0, -1), { sender: "bot", text: botText }];
          } else {
            return [...prev, { sender: "bot", text: botText }];
          }
        });
      }
    } catch (error) {
      console.error("API error!!", error);
      setLoading(false);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "خطایی رخ داده است، بعداً تلاش کنید" },
      ]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <>
      {!isOpen ? (
        <TbMessageChatbotFilled
          size={64}
          color="#9966FF"
          className="chat-icon"
          style={{
            position: "fixed",
            right: "20px",
            bottom: "20px",
            cursor: "pointer",
            borderRadius: "50%",
            padding: 5,
          }}
          onClick={handleChatBox}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#cab6f1ff")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "transparent")
          }
        />
      ) : (
        <div className={`chat-container ${animationClass}`}>
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              height: 40,
              borderBottomStyle: "solid",
              borderBottomWidth: messages.length != 0 ? 3 : 0,
              borderBottomColor: "#B574CE",
              borderRadius: 15,
            }}
          >
            {messages.length != 0 ? (
              <>
                <img
                  src={ai}
                  height="15px"
                  width="15px"
                  style={{
                    position: "absolute",
                    left: "70%",
                    transform: "translateX(-50%)",
                    margin: 0,
                  }}
                />
                <p
                  style={{
                    position: "absolute",
                    left: "50%",
                    transform: "translateX(-50%)",
                    margin: 0,
                    color: "#6d2af3ff",
                  }}
                >
                  ربات هوشمند شرکت آبفا
                </p>
              </>
            ) : null}
            <div
              style={{
                display: "inline-flex",
                borderRadius: "50%",
                padding: 4,
                marginRight: 5,
                cursor: "pointer",
                transition: "background-color 0.2s ease",
              }}
              onClick={handleChatBox}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#66646486")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "transparent")
              }
            >
              <HiXMark size={20} color="red" />
            </div>
          </div>
          {messages.length == 0 ? (
            <>
              <img
                src={ai}
                height="120px"
                width="120px"
                style={{ alignSelf: "center" }}
              />
              <div style={{ display: "flex", flexDirection: "row" }}>
                <h2
                  style={{
                    textAlign: "center",
                    color: "#B574CE",
                    marginTop: 40,
                    marginLeft: 60,
                  }}
                >
                  {" "}
                  به چت بات هوشمند شرکت آبفای مشهد خوش آمدید{" "}
                </h2>
                <p style={{ fontSize: 32, marginRight: 25 }}>👋</p>
              </div>
            </>
          ) : null}
          <div className="chat-box">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.sender}`}>
                {msg.sender == "bot" ? (
                  <img
                    src={bot}
                    height="35px"
                    width="35px"
                    style={{ marginRight: "10px" }}
                  />
                ) : (
                  <img
                    src={user}
                    height="35px"
                    width="35px"
                    style={{ marginLeft: "10px" }}
                  />
                )}
                <div className="message-text">{msg.text}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-message bot">
                <img
                  src={bot}
                  height="35px"
                  width="35px"
                  style={{ marginRight: "10px" }}
                />
                <div className="message-text">
                  Thinking...{" "}
                  <Commet
                    color="#B574CE"
                    style={{ fontSize: 5, marginBottom: -13 }}
                  />
                </div>
              </div>
            )}
          </div>
          <div className="input-area">
            <input
              dir="rtl"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              onKeyDown={handleKeyDown}
              placeholder="سوال خود را بپرسید ..."
            />
            <button
              onClick={sendMessage}
              disabled={loading}
              style={{
                justifyContent: "center",
                alignItems: "center",
                cursor: loading ? "not-allowed" : "pointer",
                marginRight: 10,
                padding: 5,
                backgroundColor: "#fff",
                borderRadius: "50%",
                border: "none",
                transform: "scaleX(-1)",
              }}
            >
              <BiSolidSend color="#9966FF" size={32} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
