export function selectedChoices(answer){const source=Array.isArray(answer?.choices)?answer.choices:answer?.choice?[answer.choice]:[];return [...new Set(source.filter(value=>typeof value==='string'&&value.trim()))]}
export function hasAnswer(answer){return selectedChoices(answer).length>0||(typeof answer?.detail==='string'&&!!answer.detail.trim())}
export function toggleChoice(answer,choice){const choices=selectedChoices(answer);return choices.includes(choice)?choices.filter(value=>value!==choice):[...choices,choice]}
