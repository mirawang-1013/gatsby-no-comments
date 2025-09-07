import { FormInput } from "./form"
import { TextInput } from "./text"
import { SelectInput, MultiSelectInput } from "./select"


export const plugin = enquirer => {
  enquirer.register(`textinput`, TextInput)
  enquirer.register(`selectinput`, SelectInput)
  enquirer.register(`multiselectinput`, MultiSelectInput)
  enquirer.register(`forminput`, FormInput)
  return enquirer
}
