<template>
  <div class="pg-root" :class="{ dark: isDark }">
    <div class="pg-container">
      <header class="pg-header">
        <div>
          <h1>vue-modality-v3 Playground</h1>
          <p>
            Mock local para testar variações, acessibilidade, slots, v-model e
            tema escuro.
          </p>
        </div>
        <button
          type="button"
          class="pg-btn pg-btn-secondary"
          @click="isDark = !isDark"
        >
          {{ isDark ? "☀️ Light Mode" : "🌙 Dark Mode" }}
        </button>
      </header>

      <section class="pg-grid">
        <button type="button" class="pg-btn" @click="basicRef?.open()">
          Modal Padrão (ref)
        </button>
        <button type="button" class="pg-btn" @click="showVModel = true">
          Modal com v-model ({{ showVModel }})
        </button>
        <button type="button" class="pg-btn" @click="centeredRef?.open()">
          Modal Centered
        </button>
        <button
          type="button"
          class="pg-btn pg-btn-danger"
          @click="errorRef?.open()"
        >
          Modal Error
        </button>
        <button
          type="button"
          class="pg-btn pg-btn-success"
          @click="successRef?.open()"
        >
          Modal Success
        </button>
        <button type="button" class="pg-btn" @click="loadingRef?.open()">
          Modal Ok Loading (Async)
        </button>
        <button type="button" class="pg-btn" @click="slotsRef?.open()">
          Slots (#header / #footer) + Teleport
        </button>
        <button type="button" class="pg-btn" @click="noBackdropRef?.open()">
          Sem Backdrop / Sem Esc
        </button>
        <button type="button" class="pg-btn" @click="minimizableRef?.open()">
          Modal Minimizable 1 (open/restaurar)
        </button>
        <button type="button" class="pg-btn" @click="minimizable2Ref?.open()">
          Modal Minimizable 2 (empilhar dock)
        </button>
      </section>

      <section class="pg-log-box">
        <div class="pg-log-header">
          <strong>Log de eventos</strong>
          <button type="button" class="pg-clear-btn" @click="logs = []">
            Limpar
          </button>
        </div>
        <ul v-if="logs.length" class="pg-log-list">
          <li v-for="(item, idx) in logs" :key="idx">{{ item }}</li>
        </ul>
        <p v-else class="pg-log-empty">Nenhum evento disparado ainda.</p>
      </section>

      <p class="pg-scroll-note">
        Conteúdo extra abaixo para testar o bloqueio de scroll do body quando um
        modal está aberto.
      </p>
      <div class="pg-spacer"></div>
    </div>

    <!-- 1. Padrão (ref) -->
    <VueModalityV3
      ref="basicRef"
      title="Modal Padrão"
      @open="log('basic: open')"
      @hide="log('basic: hide')"
      @ok="handleOk('basic', basicRef)"
      @cancel="handleCancel('basic', basicRef)"
    >
      <p>
        Conteúdo padrão controlado via <code>ref.open()</code> e
        <code>ref.hide()</code>.
      </p>
      <input
        type="text"
        placeholder="Teste foco e Tab aqui dentro"
        class="pg-input"
      />
    </VueModalityV3>

    <!-- 2. v-model -->
    <VueModalityV3
      v-model="showVModel"
      title="Modal via v-model"
      centered
      @open="log('v-model: open')"
      @hide="log('v-model: hide')"
      @ok="
        showVModel = false;
        log('v-model: ok');
      "
      @cancel="
        showVModel = false;
        log('v-model: cancel');
      "
    >
      <p>
        Este modal é controlado reativamente por
        <code>v-model="showVModel"</code>.
      </p>
      <button type="button" class="pg-btn" @click="nestedRef?.open()">
        Abrir modal empilhado
      </button>
    </VueModalityV3>

    <!-- Modal empilhado para testar Esc/Tab/scroll lock -->
    <VueModalityV3
      ref="nestedRef"
      title="Modal Empilhado"
      width="320px"
      centered
      @open="log('nested: open')"
      @hide="log('nested: hide')"
      @ok="
        nestedRef?.hide();
        log('nested: ok');
      "
      @cancel="
        nestedRef?.hide();
        log('nested: cancel');
      "
    >
      <p>Pressionar Esc fecha apenas este modal do topo.</p>
    </VueModalityV3>

    <!-- 3. Centered -->
    <VueModalityV3
      ref="centeredRef"
      title="Modal Centralizado"
      centered
      text-center
      @open="log('centered: open')"
      @hide="log('centered: hide')"
      @ok="
        centeredRef?.hide();
        log('centered: ok');
      "
      @cancel="
        centeredRef?.hide();
        log('centered: cancel');
      "
    >
      <p>Alinhado verticalmente e com texto centralizado.</p>
    </VueModalityV3>

    <!-- 4. Error -->
    <VueModalityV3
      ref="errorRef"
      title="Erro"
      error
      centered
      hide-cancel
      ok-title="Entendi"
      @open="log('error: open')"
      @hide="log('error: hide')"
      @ok="
        errorRef?.hide();
        log('error: ok');
      "
    >
      <p>Ocorreu um problema ao processar a solicitação.</p>
    </VueModalityV3>

    <!-- 5. Success -->
    <VueModalityV3
      ref="successRef"
      title="Sucesso"
      success
      centered
      hide-cancel
      ok-title="Fechar"
      @open="log('success: open')"
      @hide="log('success: hide')"
      @ok="
        successRef?.hide();
        log('success: ok');
      "
    >
      <p>Operação concluída com sucesso!</p>
    </VueModalityV3>

    <!-- 6. Async Ok Loading -->
    <VueModalityV3
      ref="loadingRef"
      title="Confirmação Assíncrona"
      centered
      :ok-loading="isSaving"
      ok-title="Salvar"
      @open="log('loading: open')"
      @hide="log('loading: hide')"
      @ok="simulateSave"
      @cancel="
        loadingRef?.hide();
        log('loading: cancel');
      "
    >
      <p>
        Clique em <strong>Salvar</strong> para simular 1.5s de carregamento.
      </p>
    </VueModalityV3>

    <!-- 7. Slots customizados + Teleport -->
    <VueModalityV3
      ref="slotsRef"
      teleport
      centered
      width="460px"
      @open="log('slots: open')"
      @hide="log('slots: hide')"
      @ok="
        slotsRef?.hide();
        log('slots: ok');
      "
      @cancel="
        slotsRef?.hide();
        log('slots: cancel');
      "
    >
      <template #header>
        <span>✨ Header Customizado via Slot</span>
      </template>

      <p>
        Este modal usa <code>teleport</code> para o <code>body</code> e slots
        personalizados.
      </p>

      <template #footer="{ ok, cancel }">
        <button
          type="button"
          class="pg-btn pg-btn-secondary"
          @click="cancel($event)"
        >
          Voltar
        </button>
        <button type="button" class="pg-btn pg-btn-success" @click="ok($event)">
          Confirmar
        </button>
      </template>
    </VueModalityV3>

    <!-- 8. Sem close no backdrop/esc -->
    <VueModalityV3
      ref="noBackdropRef"
      title="Bloqueado (sem Esc/Backdrop)"
      no-close-on-backdrop
      no-close-on-esc
      @open="log('locked: open')"
      @hide="log('locked: hide')"
      @ok="
        noBackdropRef?.hide();
        log('locked: ok');
      "
      @cancel="
        noBackdropRef?.hide();
        log('locked: cancel');
      "
    >
      <p>Só fecha pelos botões internos ou pelo ícone X.</p>
    </VueModalityV3>

    <!-- 9. Minimizable 1 -->
    <VueModalityV3
      ref="minimizableRef"
      title="Rascunho de Mensagem"
      minimizable
      centered
      @open="log('min1: open')"
      @hide="log('min1: hide')"
      @minimize="log('min1: minimize')"
      @restore="log('min1: restore')"
      @ok="handleOk('min1', minimizableRef)"
      @cancel="handleCancel('min1', minimizableRef)"
    >
      <p>
        Digite algo, clique no <strong>_</strong> e clique na caixinha do canto
        inferior direito (ou no botão de abrir novamente):
      </p>
      <input
        v-model="draftText"
        type="text"
        placeholder="Seu texto continua salvo ao minimizar..."
        class="pg-input"
      />
    </VueModalityV3>

    <!-- 10. Minimizable 2 -->
    <VueModalityV3
      ref="minimizable2Ref"
      title="Segunda Janela Minimizada"
      minimizable
      width="360px"
      @open="log('min2: open')"
      @hide="log('min2: hide')"
      @minimize="log('min2: minimize')"
      @restore="log('min2: restore')"
      @ok="handleOk('min2', minimizable2Ref)"
      @cancel="handleCancel('min2', minimizable2Ref)"
    >
      <p>
        Ao minimizar ambas, os boxes empilham sem se sobrepor no canto inferior
        direito.
      </p>
    </VueModalityV3>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

type ModalInstance = {
  open: () => void;
  hide: () => void;
  minimize?: () => void;
  restore?: () => void;
} | null;

const isDark = ref(false);
const showVModel = ref(false);
const isSaving = ref(false);
const draftText = ref("");
const logs = ref<string[]>([]);

const basicRef = ref<ModalInstance>(null);
const nestedRef = ref<ModalInstance>(null);
const centeredRef = ref<ModalInstance>(null);
const errorRef = ref<ModalInstance>(null);
const successRef = ref<ModalInstance>(null);
const loadingRef = ref<ModalInstance>(null);
const slotsRef = ref<ModalInstance>(null);
const noBackdropRef = ref<ModalInstance>(null);
const minimizableRef = ref<ModalInstance>(null);
const minimizable2Ref = ref<ModalInstance>(null);

const log = (message: string) => {
  const time = new Date().toLocaleTimeString();
  logs.value.unshift(`[${time}] ${message}`);
};

const handleOk = (name: string, modal: ModalInstance) => {
  log(`${name}: ok`);
  modal?.hide();
};

const handleCancel = (name: string, modal: ModalInstance) => {
  log(`${name}: cancel`);
  modal?.hide();
};

const simulateSave = () => {
  isSaving.value = true;
  log("loading: ok (saving...)");
  setTimeout(() => {
    isSaving.value = false;
    loadingRef.value?.hide();
    log("loading: saved & hidden");
  }, 1500);
};
</script>

<style>
body {
  margin: 0;
  font-family:
    system-ui,
    -apple-system,
    sans-serif;
}

.pg-root {
  min-height: 100vh;
  background: #f8fafc;
  color: #1e293b;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.pg-root.dark {
  background: #0f172a;
  color: #e2e8f0;
}

.pg-container {
  max-width: 860px;
  margin: 0 auto;
  padding: 32px 20px;
}

.pg-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 24px;
}

.pg-header h1 {
  margin: 0 0 6px;
  font-size: 24px;
}

.pg-header p {
  margin: 0;
  opacity: 0.75;
}

.pg-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;
}

.pg-btn {
  padding: 8px 14px;
  border: 0;
  border-radius: 6px;
  background: #2563eb;
  color: #fff;
  cursor: pointer;
  font-size: 14px;
}

.pg-btn:hover {
  opacity: 0.9;
}

.pg-btn-secondary {
  background: #475569;
}

.pg-btn-danger {
  background: #dc2626;
}

.pg-btn-success {
  background: #16a34a;
}

.pg-input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  margin-top: 8px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
}

.pg-log-box {
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 14px;
  background: rgba(148, 163, 184, 0.08);
}

.pg-log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.pg-clear-btn {
  background: transparent;
  border: 1px solid currentColor;
  color: inherit;
  border-radius: 4px;
  padding: 2px 8px;
  cursor: pointer;
  font-size: 12px;
}

.pg-log-list {
  margin: 0;
  padding-left: 18px;
  max-height: 200px;
  overflow: auto;
  font-family: ui-monospace, monospace;
  font-size: 13px;
}

.pg-log-empty {
  margin: 0;
  opacity: 0.65;
  font-size: 13px;
}

.pg-scroll-note {
  margin-top: 32px;
  opacity: 0.7;
}

.pg-spacer {
  height: 60vh;
}
</style>
