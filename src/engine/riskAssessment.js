export function getRiskCategory(score) {
  const s = Math.max(0, Math.min(100, Number(score) || 0));
  if (s >= 75) {
    return {
      label: 'Critical',
      color: '#DC2626',
      bgClass: 'bg-red-50 text-red-700 border-red-200',
      dotClass: 'bg-red-600',
    };
  }
  if (s >= 50) {
    return {
      label: 'High',
      color: '#F59E0B',
      bgClass: 'bg-amber-50 text-amber-700 border-amber-200',
      dotClass: 'bg-amber-500',
    };
  }
  if (s >= 25) {
    return {
      label: 'Moderate',
      color: '#2563EB',
      bgClass: 'bg-blue-50 text-blue-700 border-blue-200',
      dotClass: 'bg-blue-600',
    };
  }
  return {
    label: 'Low',
    color: '#16A34A',
    bgClass: 'bg-green-50 text-green-700 border-green-200',
    dotClass: 'bg-green-600',
  };
}
