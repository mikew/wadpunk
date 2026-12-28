import Edit from '@mui/icons-material/Edit'
import Terminal from '@mui/icons-material/Terminal'
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormHelperText,
  InputAdornment,
  Link,
  MenuItem,
  Stack,
} from '@mui/material'
import { forwardRef, useImperativeHandle } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { Controller, FormProvider, useForm } from 'react-hook-form'

import Translate from '#src/i18n/Translate'
import ReactHookFormTextField from '#src/react-hook-form/ReactHookFormTextField'
import { useRootDispatch } from '#src/redux/helpers'

import actions from './actions'
import { useSourcePortsContext } from './sourcePortsContext'

export interface AddSourcePortFormValues {
  id: string
  command: string
  known_source_port_id: string
  is_default: boolean
}

const SourcePortForm = forwardRef<
  UseFormReturn<AddSourcePortFormValues>,
  {
    sourcePort: AddSourcePortFormValues
    onClickSave: (
      values: AddSourcePortFormValues,
      formApi: UseFormReturn<AddSourcePortFormValues>,
    ) => Promise<void>
    onDeleteClick?: () => void
  }
>((props, ref) => {
  const formApi = useForm<AddSourcePortFormValues>({
    defaultValues: props.sourcePort,
  })
  useImperativeHandle(ref, () => formApi, [formApi])
  const { knownSourcePorts } = useSourcePortsContext()
  const dispatch = useRootDispatch()
  const knownSourcePortId = formApi.watch('known_source_port_id')

  return (
    <FormProvider {...formApi}>
      <Stack spacing={2} direction="row">
        <Box
          sx={{
            flexGrow: '1',
          }}
        >
          <ReactHookFormTextField
            name="id"
            label={<Translate scope="sourcePorts.fields.id.label" />}
            disabled={props.sourcePort.id !== ''}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Edit />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Controller
            name="is_default"
            render={({
              field: { ref, value, ...field },
              fieldState,
              formState,
            }) => {
              const isDisabled = formState.isSubmitting
              const errorMessage = fieldState.error?.message || (
                <Translate scope="sourcePorts.fields.is_default.helperText" />
              )

              return (
                <>
                  <FormControlLabel
                    inputRef={ref}
                    checked={value}
                    control={<Checkbox {...field} disabled={isDisabled} />}
                    label={
                      <Translate scope="sourcePorts.fields.is_default.label" />
                    }
                  />

                  {errorMessage ? (
                    <FormHelperText error={fieldState.invalid}>
                      {errorMessage}
                    </FormHelperText>
                  ) : undefined}
                </>
              )
            }}
          />
        </Box>

        <ReactHookFormTextField
          name="known_source_port_id"
          label={<Translate scope="sourcePorts.fields.type.label" />}
          select
          sx={{ flex: '0 0 200px' }}
          helperText={
            <>
              <Link
                onClick={() => {
                  dispatch(
                    actions.setSelectedKnownSourcePort({
                      ids: [knownSourcePortId],
                      mode: 'exclusive',
                    }),
                  )
                  dispatch(actions.toggleKnownSourcePortsDialog())
                }}
              >
                <Translate scope="sourcePorts.fields.type.moreInfo" />
              </Link>
            </>
          }
        >
          {knownSourcePorts.map((sourcePort) => {
            // Keep an unlisted port selectable if it's what was saved.
            if (
              !sourcePort.is_listed
              && sourcePort.id !== props.sourcePort.known_source_port_id
            ) {
              return null
            }

            return (
              <MenuItem key={sourcePort.id} value={sourcePort.id}>
                {sourcePort.name}
              </MenuItem>
            )
          })}
        </ReactHookFormTextField>
      </Stack>

      <ReactHookFormTextField
        name="command"
        label={<Translate scope="sourcePorts.fields.command.label" />}
        size="small"
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Terminal fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <Stack direction="row" spacing={1}>
        {props.sourcePort.id === '' ? undefined : (
          <Button
            color="error"
            variant="contained"
            onClick={props.onDeleteClick}
          >
            <Translate scope="shared.delete" />
          </Button>
        )}

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        <Button
          onClick={() => {
            formApi.reset()
          }}
        >
          <Translate scope="shared.reset" />
        </Button>

        <Button
          variant="contained"
          onClick={formApi.handleSubmit(async (values) => {
            await props.onClickSave(values, formApi)
          })}
        >
          <Translate scope="shared.save" />
        </Button>
      </Stack>
    </FormProvider>
  )
})

export default SourcePortForm
