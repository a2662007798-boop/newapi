/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { act, fireEvent, render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { beforeEach, expect, it, vi } from 'vitest'

import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'

import { RechargeFormCard } from '../components/recharge-form-card'

const i18n = createInstance()

beforeEach(async () => {
  await i18n.use(initReactI18next).init({
    lng: 'zh',
    fallbackLng: false,
    nsSeparator: false,
    resources: { en, zh },
    interpolation: { escapeValue: false },
  })
})

function renderRechargeCard(
  overrides: Partial<Parameters<typeof RechargeFormCard>[0]> = {}
) {
  return render(
    <I18nextProvider i18n={i18n}>
      <RechargeFormCard
        topupInfo={{
          enable_online_topup: false,
          enable_stripe_topup: false,
          enable_redemption: true,
          pay_methods: [],
          min_topup: 1,
          stripe_min_topup: 1,
          amount_options: [],
          discount: {},
        }}
        presetAmounts={[]}
        selectedPreset={null}
        topupAmount={0}
        paymentAmount={0}
        calculating={false}
        paymentLoading={null}
        redemptionCode=''
        redeeming={false}
        topupLink='https://shop.example.com/redeem'
        onSelectPreset={vi.fn()}
        onTopupAmountChange={vi.fn()}
        onPaymentMethodSelect={vi.fn()}
        onRedemptionCodeChange={vi.fn()}
        onRedeem={vi.fn()}
        {...overrides}
      />
    </I18nextProvider>
  )
}

it('shows the shop purchase CTA above the redemption box and updates copy when language changes', async () => {
  renderRechargeCard()

  const shopLink = screen.getByRole('link', { name: '去小铺购买兑换码' })
  expect(shopLink).toBeVisible()
  expect(shopLink).toHaveAttribute('href', 'https://shop.example.com/redeem')
  expect(shopLink).toHaveAttribute('target', '_blank')
  expect(shopLink).toHaveAttribute('rel', 'noopener noreferrer')
  expect(
    screen.getByText('先去小铺购买兑换码，然后在下方兑换框中兑换。')
  ).toBeVisible()
  expect(screen.getByText('使用兑换码为账户充值额度')).toBeVisible()

  const input = screen.getByLabelText('有兑换码吗？')
  expect(
    Boolean(
      shopLink.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING
    )
  ).toBe(true)

  await act(() => i18n.changeLanguage('en'))
  expect(
    screen.getByRole('link', { name: 'Go to Shop to Buy Code' })
  ).toBeVisible()
  expect(
    screen.getByText(
      'Buy a redemption code in the shop, then redeem it in the box below.'
    )
  ).toBeVisible()
})

it('hides the shop purchase banner when topupLink is empty or whitespace', () => {
  renderRechargeCard({ topupLink: '   ' })

  expect(screen.queryByRole('link')).toBeNull()
  expect(screen.getByLabelText('有兑换码吗？')).toBeVisible()
})

it('forwards redemption code input and submit clicks', () => {
  const onRedemptionCodeChange = vi.fn()
  const onRedeem = vi.fn()
  renderRechargeCard({
    redemptionCode: 'CODE-1234',
    onRedemptionCodeChange,
    onRedeem,
  })

  fireEvent.change(screen.getByLabelText('有兑换码吗？'), {
    target: { value: 'CODE-5678' },
  })
  expect(onRedemptionCodeChange).toHaveBeenCalledWith('CODE-5678')

  fireEvent.click(screen.getByRole('button', { name: '兑换额度' }))
  expect(onRedeem).toHaveBeenCalledTimes(1)
})
