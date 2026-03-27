export function useCurrency() {
  const currencySymbols: Record<string, string> = {
    TRY: '\u20BA',
    USD: '$',
    EUR: '\u20AC',
    GBP: '\u00A3',
  }

  function formatCurrency(
    amount: number | string | null | undefined,
    currency: string = 'TRY',
    locale: string = 'tr-TR',
  ): string {
    if (amount === null || amount === undefined) return '-'
    const num = typeof amount === 'string' ? parseFloat(amount) : amount
    if (isNaN(num)) return '-'

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num)
  }

  function formatNumber(
    amount: number | string | null | undefined,
    decimals: number = 2,
    locale: string = 'tr-TR',
  ): string {
    if (amount === null || amount === undefined) return '-'
    const num = typeof amount === 'string' ? parseFloat(amount) : amount
    if (isNaN(num)) return '-'

    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num)
  }

  function getCurrencySymbol(currency: string): string {
    return currencySymbols[currency] || currency
  }

  function parseCurrencyInput(value: string): number {
    const cleaned = value
      .replace(/[^\d,.-]/g, '')
      .replace(/\./g, '')
      .replace(',', '.')
    return parseFloat(cleaned) || 0
  }

  return {
    formatCurrency,
    formatNumber,
    getCurrencySymbol,
    parseCurrencyInput,
  }
}
