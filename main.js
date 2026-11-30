
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

let janela;

function criarJanela() {
  janela = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: "OficinaPro v1.1",
    backgroundColor: "#ffffff",
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      backgroundThrottling: false
    }
  });

  janela.loadFile(path.join(__dirname, "index.html"));

  // Guarda o último campo que estava em edição.
  // Quando o Windows devolver o foco à janela,
  // tenta restaurar esse campo.
  janela.webContents.on("did-finish-load", () => {
    janela.webContents.executeJavaScript(`
      (() => {
        if (window.__oficinaFocoInstalado) return;
        window.__oficinaFocoInstalado = true;

        let ultimoCampo = null;

        document.addEventListener("focusin", (evento) => {
          const campo = evento.target;

          if (
            campo instanceof HTMLElement &&
            campo.matches(
              "input:not([type=hidden]), textarea, [contenteditable=true]"
            )
          ) {
            ultimoCampo = campo;
          }
        });

        window.addEventListener("focus", () => {
          if (
            ultimoCampo &&
            ultimoCampo.isConnected &&
            !ultimoCampo.disabled
          ) {
            setTimeout(() => {
              ultimoCampo.focus();
            }, 50);
          }
        });
      })();
    `).catch((erro) => {
      console.error("Erro ao configurar foco:", erro);
    });
  });

  janela.on("focus", () => {
    if (janela && !janela.isDestroyed()) {
      janela.webContents.focus();
    }
  });

  janela.on("closed", () => {
    janela = null;
  });
}

// Impressão nativa do Windows.
// Deve ser acionada pela página através de uma integração
// segura; não é chamada automaticamente por window.print().
ipcMain.handle("oficinapro:imprimir", async (evento) => {
  const origem = BrowserWindow.fromWebContents(evento.sender);

  if (!origem) {
    return { sucesso: false, erro: "Janela não encontrada" };
  }

  return new Promise((resolve) => {
    origem.webContents.print(
      {
        silent: false,
        printBackground: true
      },
      (sucesso, erro) => {
        resolve({
          sucesso,
          erro: erro || null
        });
      }
    );
  });
});

app.whenReady().then(() => {
  criarJanela();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      criarJanela();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
