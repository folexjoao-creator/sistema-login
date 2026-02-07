// ===============================
// Elementos DOM
// ===============================
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const msg = document.getElementById("msg");
const loginButton = document.getElementById("loginButton");
const buttonText = document.getElementById("buttonText");
const forgotPasswordLink = document.getElementById("forgotPassword");
const contactSupportLink = document.getElementById("contactSupport");

// ===============================
// Variáveis de configuração
// ===============================
const CONFIG = {
    adminEmail: "admin@gmail.com",
    adminPassword: "123456",
    demoUsers: [
        { email: "gestor@gmail.com", password: "gestor123", name: "Gestor de Obras" },
        { email: "engenheiro@gmail.com", password: "eng123", name: "Engenheiro Civil" },
        { email: "arquiteto@gmail.com", password: "arq123", name: "Arquiteto" }
    ],
    appName: "Admin Demo",
    supportEmail: "suporte@admin.com",
    supportPhone: "(11) 99999-9999"
};

// ===============================
// FUNÇÕES AUXILIARES
// ===============================
function showMessage(text, type = 'error') {
    msg.textContent = text;
    msg.className = `msg ${type}`;
    msg.style.display = 'block';
    
    // Auto-ocultação para mensagens de sucesso/info
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            clearMessage();
        }, 5000);
    }
}

function clearMessage() {
    msg.textContent = '';
    msg.className = 'msg';
    msg.style.display = 'none';
}

function setLoading(isLoading) {
    if (isLoading) {
        loginButton.disabled = true;
        buttonText.innerHTML = '<span class="spinner"></span>Entrando...';
    } else {
        loginButton.disabled = false;
        buttonText.textContent = 'Entrar no sistema';
    }
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function addRippleEffect(event) {
    const button = event.currentTarget;
    const circle = document.createElement("span");
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;
    
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
    circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
    circle.classList.add("ripple");
    
    const ripple = button.getElementsByClassName("ripple")[0];
    if (ripple) {
        ripple.remove();
    }
    
    button.appendChild(circle);
}

// ===============================
// SIMULAÇÃO DE BACKEND (MOCK)
// ===============================
function simulateBackendLogin(email, password) {
    return new Promise((resolve, reject) => {
        // Simula delay de rede
        setTimeout(() => {
            // Verifica credenciais de admin
            if (email === CONFIG.adminEmail && password === CONFIG.adminPassword) {
                resolve({
                    success: true,
                    token: "mock-jwt-token-" + Date.now(),
                    user: {
                        email: email,
                        name: "Administrador",
                        role: "admin",
                        avatar: "👨‍💼",
                        permissions: ["all"]
                    },
                    message: "Login realizado com sucesso!"
                });
                return;
            }
            
            // Verifica usuários demo
            const demoUser = CONFIG.demoUsers.find(user => 
                user.email === email && user.password === password
            );
            
            if (demoUser) {
                resolve({
                    success: true,
                    token: "demo-jwt-token-" + Date.now(),
                    user: {
                        email: demoUser.email,
                        name: demoUser.name,
                        role: demoUser.email.split('@')[0].split('.')[0],
                        avatar: "👷",
                        permissions: ["view", "edit"]
                    },
                    message: "Login realizado com sucesso!"
                });
                return;
            }
            
            // Verifica apenas email (senha incorreta)
            const emailExists = email === CONFIG.adminEmail || 
                CONFIG.demoUsers.some(user => user.email === email);
            
            if (emailExists) {
                reject({
                    success: false,
                    message: "Senha incorreta. Tente novamente."
                });
                return;
            }
            
            // Email não encontrado
            reject({
                success: false,
                message: "Email não encontrado no sistema."
            });
        }, 800); // Simula delay de 800ms
    });
}

// ===============================
// FUNÇÃO DE LOGIN PRINCIPAL
// ===============================
async function login() {
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    // Validações iniciais
    clearMessage();
    
    if (!email) {
        showMessage('Por favor, digite seu email', 'error');
        emailInput.classList.add('error');
        emailInput.focus();
        return;
    }
    
    if (!validateEmail(email)) {
        showMessage('Por favor, digite um email válido', 'error');
        emailInput.classList.add('error');
        emailInput.focus();
        return;
    }
    
    if (!password) {
        showMessage('Por favor, digite sua senha', 'error');
        passwordInput.classList.add('error');
        passwordInput.focus();
        return;
    }
    
    if (password.length < 6) {
        showMessage('A senha deve ter pelo menos 6 caracteres', 'error');
        passwordInput.classList.add('error');
        passwordInput.focus();
        return;
    }
    
    // Remove classes de erro
    emailInput.classList.remove('error');
    passwordInput.classList.remove('error');
    
    setLoading(true);

    try {
        // Simula chamada ao backend
        const data = await simulateBackendLogin(email, password);
        
        console.log('Login simulado com sucesso:', data);
        
        if (!data.success) {
            showMessage(data.message || 'Credenciais inválidas', 'error');
            emailInput.classList.add('error');
            passwordInput.classList.add('error');
            passwordInput.value = '';
            passwordInput.focus();
            setLoading(false);
            return;
        }

        // Salva token e informações do usuário no localStorage
        localStorage.setItem("admin_token", data.token);
        localStorage.setItem("admin_user", JSON.stringify(data.user));
        localStorage.setItem("admin_last_login", new Date().toISOString());
        
        // Adiciona feedback visual
        emailInput.classList.add('success');
        passwordInput.classList.add('success');
        
        showMessage('Login realizado com sucesso! Redirecionando...', 'success');
        
        // Redireciona para dashboard após 1.5 segundos
        setTimeout(() => {
            // Em um sistema real, redirecionaria para dashboard.html
            // Para demonstração, mostra informações do usuário
            alert(`✅ Login bem-sucedido!\n\nBem-vindo, ${data.user.name}!\nEmail: ${data.user.email}\nFunção: ${data.user.role}\n\n(Em um sistema real, você seria redirecionado para o Dashboard)`);
            
            // Limpa os campos
            emailInput.value = '';
            passwordInput.value = '';
            emailInput.classList.remove('success');
            passwordInput.classList.remove('success');
            
            // Simula logout após 5 segundos para demonstração
            setTimeout(() => {
                localStorage.removeItem("admin_demo_token");
                localStorage.removeItem("admin_demo_user");
                showMessage('Sessão encerrada para demonstração', 'info');
            }, 5000);
        }, 1500);

    } catch (error) {
        console.error('Erro no login:', error);
        
        // Mensagens de erro específicas
        if (error.message && error.message.includes('Senha incorreta')) {
            showMessage('Senha incorreta. Tente novamente', 'error');
            passwordInput.classList.add('error');
            passwordInput.value = '';
            passwordInput.focus();
        } else if (error.message && error.message.includes('Email não encontrado')) {
            showMessage('Email não encontrado no sistema', 'error');
            emailInput.classList.add('error');
            emailInput.focus();
        } else {
            showMessage('Erro durante o login: ' + (error.message || 'Erro desconhecido'), 'error');
        }
        
    } finally {
        setLoading(false);
    }
}

// ===============================
// FUNÇÕES DOS LINKS
// ===============================
function forgotPassword() {
    const email = emailInput.value.trim();
    
    if (email && validateEmail(email)) {
        showMessage(`Instruções de recuperação enviadas para ${email}. Verifique sua caixa de entrada.`, 'info');
        
        // Simula envio de email
        console.log(`Simulação: Email de recuperação enviado para ${email}`);
    } else {
        const userEmail = prompt("Digite seu email para recuperar a senha:");
        if (userEmail && validateEmail(userEmail)) {
            showMessage(`Instruções de recuperação enviadas para ${userEmail}. Verifique sua caixa de entrada.`, 'info');
            console.log(`Simulação: Email de recuperação enviado para ${userEmail}`);
        } else if (userEmail) {
            showMessage('Por favor, digite um email válido.', 'error');
        }
    }
}

function contactSupport() {
    showMessage(`Suporte ${CONFIG.appName}: ${CONFIG.supportEmail} | ${CONFIG.supportPhone}`, 'info');
    
    // Opção para copiar email
    setTimeout(() => {
        if (confirm(`Deseja copiar o email de suporte (${CONFIG.supportEmail}) para a área de transferência?`)) {
            navigator.clipboard.writeText(CONFIG.supportEmail)
                .then(() => showMessage('Email copiado para a área de transferência!', 'success'))
                .catch(() => showMessage('Não foi possível copiar o email.', 'error'));
        }
    }, 500);
}

// ===============================
// EVENT LISTENERS
// ===============================
loginButton.addEventListener("click", login);
loginButton.addEventListener("click", addRippleEffect);

forgotPasswordLink.addEventListener("click", forgotPassword);
contactSupportLink.addEventListener("click", contactSupport);

emailInput.addEventListener("keydown", e => {
    if (e.key === "Enter") {
        e.preventDefault();
        login();
    }
});

passwordInput.addEventListener("keydown", e => {
    if (e.key === "Enter") {
        e.preventDefault();
        login();
    }
});

// Remove classe de erro ao digitar
emailInput.addEventListener('input', () => {
    emailInput.classList.remove('error');
    emailInput.classList.remove('success');
    clearMessage();
});

passwordInput.addEventListener('input', () => {
    passwordInput.classList.remove('error');
    passwordInput.classList.remove('success');
    clearMessage();
});

// Auto-foco no campo de email ao carregar a página
window.addEventListener('load', () => {
    emailInput.focus();
    
    // Verifica se há token salvo (usuário já logado anteriormente)
    const token = localStorage.getItem("construtech_token");
    const user = localStorage.getItem("construtech_user");
    
    if (token && user) {
        try {
            const userData = JSON.parse(user);
            showMessage(`Bem-vindo de volta, ${userData.name}!`, 'info');
            
            // Preenche automaticamente o email
            emailInput.value = userData.email;
            
            // Sugere fazer login novamente
            setTimeout(() => {
                if (confirm(`Deseja fazer login novamente como ${userData.name} (${userData.email})?`)) {
                    passwordInput.focus();
                }
            }, 1000);
        } catch (e) {
            // Dados inválidos, limpa localStorage
            localStorage.removeItem("admin demo_token");
            localStorage.removeItem("admin demo_user");
        }
    }
    
    // Preenche automaticamente para testes em localhost
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        // Aguarda um momento para não atrapalhar o auto-foco
        setTimeout(() => {
            emailInput.value = CONFIG.adminEmail;
            passwordInput.value = CONFIG.adminPassword;
            
            // Mostra dica
            showMessage('Modo de demonstração ativado. Clique em "Entrar no sistema".', 'info');
        }, 1000);
    }
});

// Demonstração de usuários demo
console.log(`👷 ${CONFIG.appName} - Sistema de Login Demo`);
console.log(`👑 Admin: ${CONFIG.adminEmail} / ${CONFIG.adminPassword}`);
console.log('👥 Usuários demo disponíveis:');
CONFIG.demoUsers.forEach(user => {
    console.log(`   ${user.email} / ${user.password} (${user.name})`);
});