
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

    // Impede o uso do menu padrão do Electron
    autoHideMenuBar: false,

    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      backgroundThrottling: false
    }
  });

  // Remove completamente o menu nativo.
  // Teste para o bug em que a digitação
  // só volta depois de pressionar Alt.
  janela.removeMenu();

  // Abre a página inicial do OficinaPro
  janela.loadFile(path.join(__dirname, "index.html"));

  // Tratamento adicional de foco
  janela.on("focus", () => {
    if (janela && !janela.isDestroyed()) {
      janela.webContents.focus();
    }
  });

  janela.on("closed", () => {
    janela = null;
  });
}

// Prepara a impressão nativa do Windows.
// Para utilizar esta função no HTML,
// será necessário integrar o botão de impressão.
ipcMain.handle("oficinapro:imprimir", async (evento) => {
  const origem = BrowserWindow.fromWebContents(evento.sender);

  if (!origem) {
    return {
      sucesso: false,
      erro: "Janela não encontrada"
    };
  }

  return new Promise((resolve) => {
    origem.webContents.print(
      {
        silent: false,
        printBackground: true
      },
      (sucesso, erro) => {
        resolve({
          sucesso: sucesso,
          erro: erro || null
        });
      }
    );
  });
});

// Inicia o aplicativo
app.whenReady().then(() => {
  criarJanela();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      criarJanela();
    }
  });
});

// Fecha o aplicativo quando todas
// as janelas forem fechadas
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

