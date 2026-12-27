import { Cta } from "@/src/components/atoms/Cta/Cta";
import { StatusScreen } from "@/src/components/atoms/StatusScreen/StatusScreen";
import EmptyCoupe from "public/icons/empty-coupe.svg";

type NoDrinksMatchProps = {
  onClearFilters: () => void;
};

export const NoDrinksMatch = ({ onClearFilters }: NoDrinksMatchProps) => (
  <StatusScreen
    size="large"
    illustration={<EmptyCoupe />}
    Heading="h3"
    title="No such mix yet"
    description="No recipe fits this combination. Try other ingredients, or clear the filters and start over."
    action={
      <Cta type="button" fill="outline" onClick={onClearFilters}>
        Clear filters
      </Cta>
    }
  />
);
