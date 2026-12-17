'use client'

import { useMemo } from 'react'
import type { ShareIdentity, ShareDeepLinkConfig } from '@/lib/modules/share/types'
import { concertShareTarget, type ShareableConcert } from '@/lib/modules/share/kinds/concert'
import { useShare } from '@/lib/modules/share/useShare'
import ShareButton from '@/lib/modules/share/ShareButton'
import { fillTemplate } from '@/lib/modules/share/deepLink'
import { shareUiLabels, concertShareLabels } from '@/lib/modules/share/labels'

interface ConcertShareButtonProps {
  concert: ShareableConcert
  identity: ShareIdentity
  deepLink: ShareDeepLinkConfig
}

export default function ConcertShareButton({ concert, identity, deepLink }: ConcertShareButtonProps) {
  const target = useMemo(
    () => concertShareTarget(concert, identity, concertShareLabels, deepLink),
    [concert, identity, deepLink],
  )

  const { activeKey, status, prepare, share } = useShare()

  const ariaLabel = fillTemplate(concertShareLabels.actionAriaTemplate, { date: concert.dateLabel })

  return (
    <ShareButton
      target={target}
      ariaLabel={ariaLabel}
      labels={shareUiLabels}
      status={activeKey === target.key ? status : 'idle'}
      variant="labelled"
      onShare={share}
      onPrepare={prepare}
    />
  )
}
