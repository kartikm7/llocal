import { useLocal } from '@renderer/hooks/useLocal'
import { apiKeyAtom, baseUrlAtom } from '@renderer/store/mocks'
import { Button } from '@renderer/ui/Button'
import { Input } from '@renderer/ui/Input'
import { DEFAULT_OLLAMA_HOST } from '@renderer/utils/models'
import { t } from '@renderer/utils/utils'
import { useAtomValue } from 'jotai'
import { ComponentProps } from 'react'
import { SubmitHandler, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { twMerge } from 'tailwind-merge'

type FormFields = {
  baseUrl?: string
  apiKey?: string
}

export const EndpointSettings = ({ className, ...props }: ComponentProps<'form'>): React.ReactElement => {
  const baseUrl = useAtomValue(baseUrlAtom)
  const apiKey = useAtomValue(apiKeyAtom)
  const { setBaseUrl, setApiKey } = useLocal()
  const { register, handleSubmit } = useForm<FormFields>({ defaultValues: { baseUrl, apiKey } })

  const onSubmit: SubmitHandler<FormFields> = (data) => {
    // an empty base url falls back to the default ollama host
    setBaseUrl(data.baseUrl?.trim() || DEFAULT_OLLAMA_HOST)
    setApiKey(data.apiKey?.trim() ?? '')
    toast.success(t('endpointSaved'))
  }

  return (
    <div className="flex flex-col gap-2 justify-center">
      <h1 className="font-thin">{t('Ollama endpoint :')}</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={twMerge('flex flex-col gap-2', className)}
        {...props}
      >
        <Input
          name="baseUrl"
          register={register}
          className="h-auto w-96"
          placeholder={DEFAULT_OLLAMA_HOST}
        />
        <Input
          name="apiKey"
          register={register}
          type="password"
          className="h-auto w-96"
          placeholder={t('API key (optional)')}
        />
        <Button type="submit" variant="primary" className="w-fit text-sm">
          {t('Save')}
        </Button>
      </form>
    </div>
  )
}
