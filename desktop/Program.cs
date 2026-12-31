// Ventana nativa para Windows. Los datos del jugador son independientes de la carpeta de la app.
using System;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal sealed class Bistro : Form
{
    const string AppUrl = "https://miga.local/";
    readonly WebView2 view = new WebView2();
    readonly bool verify;
    readonly Timer watchdog = new Timer { Interval = 30000 };
    string profile;

    [DllImport("user32.dll")]
    static extern bool SetProcessDPIAware();

    [STAThread]
    static int Main(string[] args)
    {
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        bool verify = Array.IndexOf(args, "--verify") >= 0;
        using (var window = new Bistro(verify)) Application.Run(window);
        return Environment.ExitCode;
    }

    Bistro(bool check)
    {
        verify = check;
        Text = "Miga Bistró";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(1280, 800);
        MinimumSize = new Size(800, 540);
        BackColor = Color.FromArgb(170, 202, 116);
        view.Dock = DockStyle.Fill;
        view.DefaultBackgroundColor = BackColor;
        Controls.Add(view);
        if (verify) {
            Opacity = 0;
            ShowInTaskbar = false;
            Environment.ExitCode = 2;
            watchdog.Tick += delegate { Finish("Tiempo de inicio agotado"); };
            watchdog.Start();
        } else {
            WindowState = FormWindowState.Maximized;
        }
    }

    protected override async void OnShown(EventArgs e)
    {
        base.OnShown(e);
        try {
            string folder = Path.Combine(Application.StartupPath, "juego");
            if (!File.Exists(Path.Combine(folder, "index.html")))
                throw new FileNotFoundException("Dejá el ejecutable junto a la carpeta juego y sus bibliotecas.");
            profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                                   "MigaBistro", verify ? "Pruebas" : "Perfil");
            var env = await CoreWebView2Environment.CreateAsync(null, profile);
            await view.EnsureCoreWebView2Async(env);
            var core = view.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping("miga.local", folder, CoreWebView2HostResourceAccessKind.Deny);
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.NavigationStarting += (sender, ev) => {
                if (!ev.Uri.StartsWith(AppUrl, StringComparison.Ordinal) && !ev.Uri.StartsWith("blob:" + AppUrl, StringComparison.Ordinal))
                    ev.Cancel = true;
            };
            core.NewWindowRequested += (sender, ev) => ev.Handled = true;
            core.ContainsFullScreenElementChanged += delegate {
                bool full = core.ContainsFullScreenElement;
                FormBorderStyle = full ? FormBorderStyle.None : FormBorderStyle.Sizable;
                WindowState = FormWindowState.Maximized;
            };
            core.NavigationCompleted += async (sender, ev) => {
                try {
                    if (!ev.IsSuccess) { Finish(ev.WebErrorStatus.ToString()); return; }
                    if (verify) {
                        string result = await core.ExecuteScriptAsync(
                            "(function(){try{" +
                            "const q=s=>document.querySelector(s), data=JSON.parse(localStorage.getItem(Miga.key));" +
                            "if(!Miga.parseSave(JSON.stringify(data)) || !q('#lvl').textContent) throw Error('partida');" +
                            "q('nav [data-panel=menu]').click(); if(!q('.rehearse')) throw Error('carta');" +
                            "q('.rehearse').click(); if(!q('.mg-board')) throw Error('minijuego');" +
                            "q('.exit').click(); q('nav [data-panel=room]').click(); q('[data-action=decorate]').click();" +
                            "if(q('#design').hidden || !q('[data-do=inventory]')) throw Error('tienda');" +
                            "return 'OK';}catch(e){return String(e)}})()");
                        Finish(result == "\"OK\"" ? null : result);
                    }
                } catch (Exception ex) { Finish(ex.Message); }
            };
            core.Navigate(AppUrl + "index.html");
        } catch (Exception ex) { Finish(ex.Message); }
    }

    void Finish(string error)
    {
        watchdog.Stop();
        Environment.ExitCode = error == null ? 0 : 1;
        if (verify) Console.WriteLine(error ?? "OK");
        else if (error != null) MessageBox.Show(this, error + "\n\nVerificá la instalación de Microsoft Edge WebView2.", Text);
        Close();
    }
}
