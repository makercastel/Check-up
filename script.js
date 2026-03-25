import { initializeApp } from "https://www.gstatic.com/firebasejs/9.17.1/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/9.17.1/firebase-database.js";

// 1. Configuração do seu Firebase (Verifique se o AppID está correto para Web)
const firebaseConfig = {
    apiKey: "AIzaSyAo-P6CDEoZwDljmLOs9M4vyM8KVNpVNbQ",
    authDomain: "aplicativo-78b22.firebaseapp.com",
    databaseURL: "https://aplicativo-78b22-default-rtdb.firebaseio.com",
    projectId: "aplicativo-78b22",
    storageBucket: "aplicativo-78b22.firebasestorage.app",
    messagingSenderId: "284898522347",
    appId: "1:284898522347:web:94f3aa7d0327789acafaae"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// 2. Capturar parâmetros da URL
const params = new URLSearchParams(window.location.search);
const idProd = params.get('p');
const idVend = params.get('v');

// Variáveis de Controle
let telefoneVendedor = "5562996563279"; 
let nomeDoVendedor = "Consultor Autorizado";
let urlImagemProduto = "https://via.placeholder.com/300?text=Sem+Imagem"; // Imagem padrão caso falhe

async function buscarDados() {
    // Blindagem 1: Verifica se o link tem os dados necessários
    if (!idProd || !idVend) {
        document.body.innerHTML = `
            <div style="text-align:center; margin-top:100px; font-family:sans-serif;">
                <h2>❌ Link Inválido</h2>
                <p>Peça um novo link ao seu consultor.</p>
            </div>`;
        return;
    }

    try {
        // Busca paralela para ganhar velocidade
        const [prodSnap, userSnap] = await Promise.all([
            get(ref(db, `produtos/${idProd}`)),
            get(ref(db, `usuario/${idVend}`))
        ]);

        if (prodSnap.exists()) {
            const p = prodSnap.val();
            
            // Blindagem 2: Tenta vários nomes de campo para a imagem
            urlImagemProduto = p.imagem || p.img || p.foto || p.url || urlImagemProduto;

            // Preenche o Produto com segurança (verifica se o elemento existe antes)
            const elImg = document.getElementById('p-img');
            const elNome = document.getElementById('p-nome');
            const elPreco = document.getElementById('p-preco');

            if (elImg) elImg.src = urlImagemProduto;
            if (elNome) elNome.innerText = p.nome || "Produto sem nome";
            
            // Formata o preço se for número
            if (elPreco) {
                const precoNum = parseFloat(p.valor);
                elPreco.innerText = isNaN(precoNum) ? `R$ ${p.valor}` : precoNum.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
            }
            
            // Dados do Vendedor
            if (userSnap.exists()) {
                const u = userSnap.val();
                nomeDoVendedor = u.nome || nomeDoVendedor;
                telefoneVendedor = u.telefone || telefoneVendedor;
                // Remove caracteres não numéricos do WhatsApp por segurança
                telefoneVendedor = telefoneVendedor.replace(/\D/g, '');
            }

            if (document.getElementById('v-nome')) {
                document.getElementById('v-nome').innerText = nomeDoVendedor;
            }

            // Mostra o conteúdo
            document.getElementById('loading-screen').style.display = "none";
            document.getElementById('app-content').style.display = "block";

        } else {
            alert("Produto não encontrado!");
        }
    } catch (error) {
        console.error("Erro Crítico:", error);
        alert("Erro ao carregar dados. Verifique sua internet.");
    }
}

// 4. Lógica do Botão Finalizar
document.getElementById('btn-finalizar').addEventListener('click', () => {
    const elNomeCli = document.getElementById('cli-nome');
    const elEndCli = document.getElementById('cli-end');
    
    if (!elNomeCli.value || !elEndCli.value) {
        alert("⚠️ Por favor, preencha seu Nome e Endereço.");
        return;
    }

    const prodNome = document.getElementById('p-nome').innerText;
    const prodPreco = document.getElementById('p-preco').innerText;

    // Blindagem 3: EncodeURIComponent para evitar erro com caracteres especiais (&, #, ?)
    const mensagem = encodeURIComponent(
        `*FOTO DO PRODUTO:* ${urlImagemProduto}\n\n` + 
        `*📦 NOVO PEDIDO CONFIRMADO*\n` +
        `_______________________________\n\n` +
        `*🛍️ PRODUTO:* ${prodNome}\n` +
        `*💰 VALOR:* ${prodPreco}\n\n` +
        `*👤 CLIENTE:* ${elNomeCli.value}\n` +
        `*📍 ENDEREÇO:* ${elEndCli.value}\n` +
        `_______________________________\n\n` +
        `*👤 VENDEDOR:* ${nomeDoVendedor}\n` +
        `*🚀 Enviado via MakerCastel*`
    );

    window.location.href = `https://wa.me/${telefoneVendedor}?text=${mensagem}`;
});

buscarDados();
