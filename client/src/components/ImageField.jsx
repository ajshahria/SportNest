import { ImageUp } from "lucide-react";
import { useId } from "react";
import { toast } from "sonner";
import { useUploadImage } from "../lib/queries.js";
import { isWebAddress } from "../lib/validate.js";
import { useAuth } from "./AuthProvider.jsx";
import { FacilityImage } from "./FacilityImage.jsx";
import { Field } from "./Field.jsx";

const MAX_BYTES = 4 * 1024 * 1024;

/** Upload a file, or paste a link. Either way the form stores an image address. */
export function ImageField({ value, onChange, inputRef, type, error }) {
  const { isDemo } = useAuth();
  const fileId = useId();
  const upload = useUploadImage();

  function handleFile(event) {
    const file = event.target.files[0];
    event.target.value = ""; // Lets the same file be chosen again.
    if (!file) return;
    if (file.size > MAX_BYTES) {
      toast.error("That image is over 4 MB. Choose a smaller one.");
      return;
    }
    upload.mutate(file, {
      onSuccess: ({ url }) => {
        onChange(url);
        toast.success("Image uploaded.");
      },
      onError: (err) => toast.error(err.message),
    });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[15rem_1fr]">
      <FacilityImage
        src={isWebAddress(value) ? value : null}
        type={type}
        alt="Preview of the facility photo"
        className="aspect-3/2 w-full rounded"
      />
      <div className="grid content-start gap-4">
        {isDemo ? (
          <p className="text-muted">
            Demo accounts can't upload images. Paste an image link instead.
          </p>
        ) : (
          <div>
            <input
              id={fileId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFile}
              disabled={upload.isPending}
              className="peer sr-only"
            />
            <label
              htmlFor={fileId}
              className="btn btn-outline cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-flag"
            >
              <ImageUp size={18} aria-hidden="true" />
              {upload.isPending ? "Uploading…" : "Upload an image"}
            </label>
            <p className="mt-1.5 text-sm text-muted">JPG, PNG or WebP, up to 4 MB.</p>
          </div>
        )}
        <Field label={isDemo ? "Image link" : "Or paste an image link"} error={error}>
          {(props) => (
            <input
              ref={inputRef}
              type="url"
              placeholder="https://"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              {...props}
            />
          )}
        </Field>
      </div>
    </div>
  );
}
