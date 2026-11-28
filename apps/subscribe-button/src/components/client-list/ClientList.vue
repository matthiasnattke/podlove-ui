<template>
  <ul class="podlove-subscribe-button--client-list grid tablet:grid-cols-2 mobile:grid-cols-1 gap-3 w-full">
    <li
      v-for="(entry, index) in state.clients"
      :key="index"
      class="block"
      :aria-label="t('A11Y.CLIENT', entry)"
    >
      <a
        class="
          podlove-subscribe-button--client
          flex
          items-center
          gap-3
          w-full
          h-16
          px-4
          rounded-2xl
          bg-gray-100
          hover:bg-gray-200
          cursor-pointer
          font-bold
          transition
          hover:-translate-y-px
        "
        rel="noopener"
        target="_blank"
        :style="state.font"
        :href="entry.rss ? null : entry.link"
        @click="onClick(entry)"
      >
        <span class="block flex-none w-8">
          <img v-if="entry.icon" class="w-8 h-8 rounded-lg" aria-hidden="true" :src="entry.icon" />
        </span>
        <span>{{ entry.title }}</span>
        <arrow-to-right-icon class="ml-auto opacity-50" />
      </a>
    </li>
  </ul>
</template>

<script lang="ts" setup>
import { mapState } from 'redux-vuex';
import { ArrowToRightIcon } from '@podlove/components';
import { useI18n } from 'vue-i18n';
import { PodloveSubscribeButtonClient } from '@podlove/types';
import * as select from '../../store/selectors.js';

const { t } = useI18n();

const emit = defineEmits(['clientSelect']);

const state = mapState({
  clients: select.clients
});

const onClick = (client: PodloveSubscribeButtonClient) => {
  emit('clientSelect', client);
};
</script>
