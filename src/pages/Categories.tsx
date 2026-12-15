import { useEffect, useState } from 'react';
import { MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { Category } from '@/types';
import { getCategories, setCategoryActive } from '@/services/categoryService';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CategoryIcon, DataCard, ErrorState, ListRow, LoadingState, PageHeader } from '@/components/common';
import { cn } from '@/utils/cn';

const Categories = () => {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadCategories() {
      try {
        setCategories(await getCategories());
      } catch (error) {
        setErrorMessage((error as Error).message);
      }
    }
    loadCategories();
  }, []);

  async function handleToggleCategory(category: Category) {
    try {
      const updated = await setCategoryActive(category.id, !category.isActive);
      setCategories((current) => current && current.map((c) => (c.id === updated.id ? updated : c)));
    } catch (error) {
      toast({ title: 'Could not update category', description: (error as Error).message, variant: 'destructive' });
    }
  }

  if (errorMessage) return <ErrorState message={errorMessage} />;
  if (!categories) return <LoadingState />;

  const groups = [
    { title: 'Money in', items: categories.filter((c) => c.type === 'income' || c.type === 'both') },
    { title: 'Money out', items: categories.filter((c) => c.type === 'expense' || c.type === 'both') },
  ];

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Organize"
        title="Categories"
        description="How entries are grouped in reports and budgets. Turn one off to hide it from new entries."
        action={{ label: 'Add category', onClick: () => undefined, icon: Plus }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
        {groups.map((group) => (
          <DataCard key={group.title} title={group.title} eyebrow={`${group.items.length} categories`}>
            <ul className="divide-y divide-border/60">
              {group.items.map((category) => (
                <ListRow
                  key={category.id}
                  className={cn('transition-opacity', !category.isActive && 'opacity-50')}
                  leading={<CategoryIcon icon={category.icon} color={category.color} />}
                  title={category.name}
                  subtitle={category.isActive ? 'Active' : 'Hidden from new entries'}
                  trailing={
                    <>
                      <Switch
                        checked={category.isActive}
                        onCheckedChange={() => handleToggleCategory(category)}
                        aria-label={`${category.isActive ? 'Hide' : 'Show'} ${category.name}`}
                      />
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Actions for ${category.name}`} className="h-8 w-8 rounded-full text-muted-foreground">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="gap-2">
                            <Pencil className="w-4 h-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-expense focus:text-expense">
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </>
                  }
                />
              ))}
            </ul>
          </DataCard>
        ))}
      </div>
    </div>
  );
};

export default Categories;
