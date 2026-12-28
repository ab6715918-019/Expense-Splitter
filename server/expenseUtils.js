
function validateUserIds(userIds) {
  if (!Array.isArray(userIds) || userIds.length === 0) {
    throw new Error('At least one participant is required.')
  }

  if (
    userIds.some(id => !Number.isSafeInteger(id) || id <= 0) ||
    new Set(userIds).size !== userIds.length
  ) {
    throw new Error('Participant IDs must be positive and unique.')
  }
}

function validateTotalAmount(totalAmountPaise) {
  if (
    !Number.isSafeInteger(totalAmountPaise) ||
    totalAmountPaise <= 0
  ) {
    throw new Error('Total amount must be a positive safe integer.')
  }
}

function calculateEqualSplit(totalAmountPaise, userIds) {
  validateTotalAmount(totalAmountPaise)
  validateUserIds(userIds)

  const baseShare = Math.floor(
    totalAmountPaise / userIds.length
  )

  const remainder = totalAmountPaise % userIds.length

  return userIds.map((userId, index) => ({
    user_id: userId,
    amount_owed_paise:
      baseShare + (index < remainder ? 1 : 0)
  }))
}

function calculateExactSplit(splits, totalAmountPaise) {
  validateTotalAmount(totalAmountPaise)

  if (!Array.isArray(splits) || splits.length === 0) {
    throw new Error('At least one split is required.')
  }

  validateUserIds(splits.map(split => split.user_id))

  if (
    splits.some(split =>
      !Number.isSafeInteger(split.amount_owed_paise) ||
      split.amount_owed_paise <= 0
    )
  ) {
    throw new Error('Every exact split must be a positive integer.')
  }

  const totalSplitAmount = splits.reduce(
    (sum, split) => sum + split.amount_owed_paise,
    0
  )

  if (
    !Number.isSafeInteger(totalSplitAmount) ||
    totalSplitAmount !== totalAmountPaise
  ) {
    throw new Error('Exact split amounts must equal the total expense.')
  }

  return splits.map(split => ({
    user_id: split.user_id,
    amount_owed_paise: split.amount_owed_paise
  }))
}

function calculatePercentageSplit(totalAmountPaise, splits) {
  validateTotalAmount(totalAmountPaise)

  if (!Array.isArray(splits) || splits.length === 0) {
    throw new Error('At least one split is required.')
  }

  validateUserIds(splits.map(split => split.user_id))

  if (
    splits.some(split =>
      typeof split.percentage !== 'number' ||
      !Number.isFinite(split.percentage) ||
      split.percentage <= 0 ||
      split.percentage > 100
    )
  ) {
    throw new Error('Every percentage must be greater than 0 and at most 100.')
  }

  const totalPercentage = splits.reduce(
    (sum, split) => sum + split.percentage,
    0
  )

  if (Math.abs(totalPercentage - 100) > 1e-8) {
    throw new Error('Percentages must add up to 100.')
  }

  const calculatedSplits = splits.map(split => {
    const exactShare =
      totalAmountPaise * (split.percentage / 100)

    return {
      user_id: split.user_id,
      amount_owed_paise: Math.floor(exactShare),
      fractionalPart: exactShare - Math.floor(exactShare)
    }
  })

  const assignedAmount = calculatedSplits.reduce(
    (sum, split) => sum + split.amount_owed_paise,
    0
  )

  let remainder = totalAmountPaise - assignedAmount

  // Give remaining paise to participants with the largest fractional shares.
  const order = calculatedSplits
    .map((split, index) => ({
      index,
      fractionalPart: split.fractionalPart
    }))
    .sort((a, b) => b.fractionalPart - a.fractionalPart)

  for (let i = 0; remainder > 0; i++, remainder--) {
    calculatedSplits[order[i % order.length].index].amount_owed_paise++
  }

  return calculatedSplits.map(split => ({
    user_id: split.user_id,
    amount_owed_paise: split.amount_owed_paise
  }))
}

export {
  calculateEqualSplit,
  calculateExactSplit,
  calculatePercentageSplit
}
