<template>
  <div
    class="
      podlove-subscribe-button--finish
      m-6
      p-7
      mobile:p-5
      max-w-lg
      w-full
      max-h-full
      bg-white
      text-gray-900
      rounded-3xl
      shadow-2xl
    "
  >
    <div class="mb-5 flex justify-between items-center gap-4">
      <button
        class="podlove-subscribe-button--round flex items-center gap-2 h-10 pl-3 pr-4 rounded-full bg-gray-100 font-bold transition-colors"
        :title="t('A11Y.BACK')"
        @click="back"
      >
        <arrow-to-left-icon />
        <span>{{ t('BACK_TO_LIST') }}</span>
      </button>
      <button
        class="podlove-subscribe-button--round flex-none w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 transition-colors"
        :title="t('A11Y.CLOSE')"
        @click="close"
      >
        <close-icon />
      </button>
    </div>
    <div class="h-px bg-gray-200 mb-5"></div>
    <finish-card class="text-base" />
  </div>
</template>

<script lang="ts" setup>
import { injectStore } from 'redux-vuex';
import { ArrowToLeftIcon, CloseIcon, Divider } from '@podlove/components';
import { useI18n } from 'vue-i18n';

import * as overlay from '@podlove/button-actions/overlay';
import * as list from '@podlove/button-actions/list';

import FinishCard from '../components/finish-card/FinishCard.vue';

const { t } = useI18n();

const dispatch = injectStore().dispatch;

const close = () => {
  dispatch(overlay.hide());
};

const back = () => {
  dispatch(list.show());
};
</script>

<style lang="postcss" scoped>
.podlove-subscribe-button--clients {
  --podlove-component--divider--color: var(--podlove-subscribe-button--divider--color);
}
</style>
