"use client";

import {useForm, Controller} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import Spinner from "@/components/ui/app/spinner";
import {Button} from "@/components/ui/coss/button";
import {Input} from "@/components/ui/coss/input";
import {Textarea} from "@/components/ui/coss/textarea";
import {Label} from "@/components/ui/coss/label";
import {DialogFooter, DialogPanel} from "@/components/ui/coss/dialog";
import {
  CollectionColorPicker,
  getRandomCollectionColorValue,
} from "@/components/library/CollectionColorPicker";
import {collectionSchema, type CollectionFormValues} from "@/components/library/collection-schema";

export const ADD_BOOKMARK_COLLECTION_FORM_ID = "add-bookmark-create-collection-form";

type AddBookmarkCreateCollectionStepProps = {
  isSubmitting: boolean;
  onBack: () => void;
  onSubmit: (data: CollectionFormValues) => void;
};

export function AddBookmarkCreateCollectionStep({
  isSubmitting,
  onBack,
  onSubmit,
}: AddBookmarkCreateCollectionStepProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: {errors, isValid},
  } = useForm<CollectionFormValues>({
    resolver: zodResolver(collectionSchema),
    defaultValues: {
      name: "",
      description: "",
      color: getRandomCollectionColorValue(),
    },
    mode: "onChange",
  });

  return (
    <>
      <DialogPanel>
        <form
          id={ADD_BOOKMARK_COLLECTION_FORM_ID}
          className="space-y-4"
          onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="add-bookmark-collection-name">Name</Label>
            <Input
              id="add-bookmark-collection-name"
              placeholder="e.g. Project Alpha"
              {...register("name")}
              autoFocus
              error={errors.name?.message}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="add-bookmark-collection-description">Description</Label>
            <Textarea
              id="add-bookmark-collection-description"
              placeholder="What's this collection for?"
              className="resize-none"
              {...register("description")}
              error={errors.description?.message}
            />
          </div>
          <Controller
            name="color"
            control={control}
            render={({field}) => (
              <CollectionColorPicker value={field.value} onChange={field.onChange} />
            )}
          />
        </form>
      </DialogPanel>
      <DialogFooter>
        <Button variant="ghost" type="button" onClick={onBack}>
          Back
        </Button>
        <Button
          type="submit"
          form={ADD_BOOKMARK_COLLECTION_FORM_ID}
          disabled={isSubmitting || !isValid}>
          {isSubmitting ? <Spinner className="mx-auto size-4 animate-spin" /> : null}
          Create
        </Button>
      </DialogFooter>
    </>
  );
}
