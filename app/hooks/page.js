import Component from '@/components/hooks/Component'
import EffectExample from '@/components/hooks/EffectExample'
import FetchExample from '@/components/hooks/FetchExample'
import FormExample from '@/components/hooks/FormExample'
import TimerExample from '@/components/hooks/TimerExample'
import React from 'react'
export const metadata = {
    title: "Hooks Learning | use State"
}
export default function page() {
  return (
    <div>
      {/* <Component />
      <FormExample /> */}
      <EffectExample />
      <TimerExample />
      <FetchExample />
    </div>
  )
}
