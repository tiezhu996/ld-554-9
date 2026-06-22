<template>
  <div>
    <FinanceChart type="line" title="利润趋势" :labels="['1月','2月','3月','4月','5月']" :values="[12,18,11,24,20]" />
    <el-button :icon="Download" :loading="exporting" @click="exportReport">导出 Excel</el-button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Download } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import FinanceChart from '@/components/common/FinanceChart.vue';
import { exportProfit } from '@/api/transaction';
import { downloadBlob, getFilenameFromContentDisposition } from '@/utils/export';

const exporting = ref(false);

async function exportReport() {
  try {
    exporting.value = true;
    const response = await exportProfit();
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const filename = getFilenameFromContentDisposition(response.headers['content-disposition']);
    downloadBlob(blob, filename);
    ElMessage.success('导出成功');
  } catch (error) {
    console.error('导出失败:', error);
  } finally {
    exporting.value = false;
  }
}
</script>
