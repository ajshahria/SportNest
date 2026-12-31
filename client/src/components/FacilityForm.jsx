import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { SPORTS } from "../lib/sports.js";
import { isWebAddress } from "../lib/validate.js";
import { Field } from "./Field.jsx";
import { ImageField } from "./ImageField.jsx";
import { SlotPicker } from "./SlotPicker.jsx";

const emptyFacility = {
  name: "",
  facility_type: "",
  image: "",
  location: "",
  price_per_hour: "",
  capacity: "",
  available_slots: [],
  description: "",
};

const notBlank = (message) => (value) => value.trim() !== "" || message;

/** Used to add a facility and to edit one. `onSave` returns a promise. */
export function FacilityForm({ facility = emptyFacility, ownerEmail, submitLabel, onSave }) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: facility });
  const type = useWatch({ control, name: "facility_type" });

  async function onSubmit(values) {
    try {
      await onSave(values);
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid gap-6 rounded border border-line bg-panel p-5 sm:p-8"
    >
      <div className="grid items-start gap-6 sm:grid-cols-2">
        <Field label="Facility name" error={errors.name}>
          {(props) => (
            <input
              maxLength={80}
              {...props}
              {...register("name", { validate: notBlank("Enter the facility's name.") })}
            />
          )}
        </Field>
        <Field label="Facility type" error={errors.facility_type}>
          {(props) => (
            <select {...props} {...register("facility_type", { required: "Choose a sport." })}>
              <option value="">Choose a sport</option>
              {SPORTS.map((sport) => (
                <option key={sport.type}>{sport.type}</option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <Controller
        name="image"
        control={control}
        rules={{ validate: (value) => isWebAddress(value) || "Upload an image or paste its link." }}
        render={({ field }) => (
          <ImageField
            value={field.value}
            onChange={field.onChange}
            inputRef={field.ref}
            type={type}
            error={errors.image}
          />
        )}
      />

      <Field label="Location" error={errors.location}>
        {(props) => (
          <input
            maxLength={120}
            placeholder="Area and city"
            {...props}
            {...register("location", { validate: notBlank("Enter the location.") })}
          />
        )}
      </Field>

      <div className="grid items-start gap-6 sm:grid-cols-2">
        <Field label="Price per hour (Tk)" error={errors.price_per_hour}>
          {(props) => (
            <input
              type="number"
              inputMode="numeric"
              min="1"
              {...props}
              {...register("price_per_hour", {
                valueAsNumber: true,
                validate: (value) => value > 0 || "Enter a price above 0.",
              })}
            />
          )}
        </Field>
        <Field label="Capacity (people)" error={errors.capacity}>
          {(props) => (
            <input
              type="number"
              inputMode="numeric"
              min="1"
              {...props}
              {...register("capacity", {
                valueAsNumber: true,
                validate: (value) =>
                  (Number.isInteger(value) && value > 0) || "Enter a whole number, 1 or more.",
              })}
            />
          )}
        </Field>
      </div>

      <Controller
        name="available_slots"
        control={control}
        rules={{ validate: (slots) => slots.length > 0 || "Choose at least one time slot." }}
        render={({ field }) => (
          <SlotPicker
            value={field.value}
            onChange={field.onChange}
            error={errors.available_slots}
          />
        )}
      />

      <Field
        label="Description"
        error={errors.description}
        hint="Surface, lighting, changing rooms, parking: what would you want to know?"
      >
        {(props) => (
          <textarea
            rows={5}
            maxLength={1500}
            {...props}
            {...register("description", {
              validate: (value) =>
                value.trim().length >= 20 || "Write at least 20 characters about the place.",
            })}
          />
        )}
      </Field>

      <Field label="Owner email" hint="Filled in from your account.">
        {(props) => <input type="email" readOnly value={ownerEmail} {...props} />}
      </Field>

      <div>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full sm:w-auto">
          {isSubmitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
