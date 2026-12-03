<template>
  <div
    class="
      podlove-subscribe-button--clients
      m-6
      p-7
      mobile:p-5
      max-w-lg
      w-full
      max-h-full
      bg-white
      text-gray-900
      overflow-y-auto
      rounded-3xl
      shadow-2xl
    "
  >
    <div class="mb-5 flex justify-between items-start gap-4">
      <div>
        <h1 class="tablet:text-2xl mobile:text-xl font-extrabold tracking-tight">
          {{ t('SUBSCRIBE') }}
        </h1>
        <p class="mt-1 text-sm text-gray-600">{{ t('SUBSCRIBE_HINT') }}</p>
      </div>
      <button
        class="podlove-subscribe-button--round flex-none w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 transition-colors"
        :title="t('A11Y.CLOSE')"
        @click="close"
      >
        <close-icon />
      </button>
    </div>
    <div class="h-px bg-gray-200 mb-5"></div>
    <client-list @clientSelect="finish" />
  </div>
</template>

<script setup lang="ts">
import { injectStore } from 'redux-vuex';
import { Divider, CloseIcon } from '@podlove/components';
import { useI18n } from 'vue-i18n';
import * as overlay from '@podlove/button-actions/overlay';
import * as finishCard from '@podlove/button-actions/finish-card';

import ClientList from '../components/client-list/ClientList.vue';

const { t } = useI18n();

const dispatch = injectStore().dispatch;

const close = () => {
  dispatch(overlay.hide());
};

const finish = (client: finishCard.showPayload) => {
  dispatch(finishCard.show(client));
};
</script>

<style lang="postcss" scoped>
.podlove-subscribe-button--clients {
  --podlove-component--divider--color: var(--podlove-subscribe-button--divider--color);
}
</style>
